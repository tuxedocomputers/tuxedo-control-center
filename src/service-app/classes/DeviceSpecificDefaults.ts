import { ScalingDriver } from '../../common/classes/LogicalCpuController';
import { CpuController } from '../../common/classes/CpuController';
import { defaultCustomProfile, DeviceID, TUXEDODevice } from '../../common/models/DefaultProfiles';
import { CTGPOffsetConfig, FrequencyConfig, generateProfileId, ITccProfile } from '../../common/models/TccProfile';
import { customFanPreset } from '../../common/models/TccFanTable';
import { ODMProfileWorker } from './ODMProfileWorker';
import { TDPInfo, TuxedoIOAPI } from '../../native-lib/TuxedoIOAPI';
import { spawnCmdAsync } from '../../common/classes/Utils';

export class DeviceSpecificDefaults {
    private deviceID: DeviceID;

    private maximumCTGPOffset: number | undefined;

    public constructor(devID: DeviceID) {
        this.deviceID = devID;
    }

    public async initialize() {
        this.maximumCTGPOffset = await this.getMaxCTGPOffset();
    }

    // todo: function too long, could be splitted with cpu, display, webcam, fan, odm subfunctions
    public fill(inputProfile: ITccProfile): ITccProfile {
        const profile: ITccProfile = JSON.parse(JSON.stringify(inputProfile));
        const dev: TUXEDODevice = this.deviceID.tuxDev;

        if (profile.id === undefined) {
            profile.id = generateProfileId();
            console.log(
                `TuxedoControlCenterDaemon: fillDeviceSpecificDefaults: Generated id (${profile.id}) for ${profile.name}`,
            );
        }

        if (profile.description === 'undefined') {
            profile.description = '';
        }

        const cpu: CpuController = new CpuController('/sys/devices/system/cpu');
        if (profile.cpu.onlineCores === undefined) {
            profile.cpu.onlineCores = cpu.cores?.length;
        }

        if (profile.cpu.useMaxPerfGov === undefined) {
            profile.cpu.useMaxPerfGov = false;
        }

        // Min and max range considering all cores
        // Takes into consideration that different cores can have different ranges
        let cpuInfoMinFreq = cpu.cores[0].cpuinfoMinFreq.readValueNT();
        let cpuInfoMaxFreq = cpu.cores[0].cpuinfoMaxFreq.readValueNT();

        for (const core of cpu.cores) {
            const coreMinFreq = core.cpuinfoMinFreq.readValueNT();
            const coreMaxFreq = core.cpuinfoMaxFreq.readValueNT();
            if (coreMinFreq !== undefined && coreMinFreq < cpuInfoMinFreq) {
                cpuInfoMinFreq = coreMinFreq;
            }
            if (coreMaxFreq !== undefined && coreMaxFreq > cpuInfoMaxFreq) {
                cpuInfoMaxFreq = coreMaxFreq;
            }
        }

        const minFreq = cpuInfoMinFreq;

        if (profile.cpu.scalingMinFrequency === undefined || profile.cpu.scalingMinFrequency < minFreq) {
            profile.cpu.scalingMinFrequency = minFreq;
        }

        const scalingAvailableFrequencies = cpu.cores[0].scalingAvailableFrequencies.readValueNT();
        const scalingdriver = cpu.cores[0].scalingDriver.readValueNT();
        let maxFreq = scalingAvailableFrequencies !== undefined ? scalingAvailableFrequencies[0] : cpuInfoMaxFreq;

        if (scalingdriver === ScalingDriver.intel_pstate && dev === TUXEDODevice.GEMINI17I04) {
            // Workaround for not being able to activate turbo boost for profile generation
            maxFreq = 5800000;
        }
        const boost = cpu.boost.readValueNT();
        if (boost !== undefined && scalingdriver === ScalingDriver.acpi_cpufreq) {
            maxFreq += 1000000;
        }

        let reducedAvailableFreq: number;
        if (scalingdriver === ScalingDriver.acpi_cpufreq) {
            // Boost dependent reduced freq only for acpi_cpufreq
            reducedAvailableFreq = boost === undefined ? cpu.cores[0].getReducedAvailableFreqNT() : cpuInfoMaxFreq;
        } else {
            reducedAvailableFreq = cpu.cores[0].getReducedAvailableFreqNT();
        }

        // Handle defaults
        if (profile.cpu.scalingMaxFrequency === undefined) {
            profile.cpu.scalingMaxFrequency = maxFreq;
        } else if (profile.cpu.scalingMaxFrequency === FrequencyConfig.ReducedFrequency) {
            profile.cpu.scalingMaxFrequency = reducedAvailableFreq;
        }
        // Enforce boundaries
        if (profile.cpu.scalingMaxFrequency < profile.cpu.scalingMinFrequency) {
            profile.cpu.scalingMaxFrequency = profile.cpu.scalingMinFrequency;
        } else if (profile.cpu.scalingMaxFrequency > maxFreq) {
            profile.cpu.scalingMaxFrequency = maxFreq;
        }

        if (profile.cpu.governor === undefined) {
            profile.cpu.governor = defaultCustomProfile.cpu.governor;
        }

        if (profile.cpu.energyPerformancePreference === undefined) {
            profile.cpu.energyPerformancePreference = defaultCustomProfile.cpu.energyPerformancePreference;
        }

        if (profile.cpu.noTurbo === undefined) {
            profile.cpu.noTurbo = defaultCustomProfile.cpu.noTurbo;
        }

        if (profile.display === undefined) {
            profile.display = {};
        }

        if (profile.display.useRefRate === undefined) {
            profile.display.useRefRate = false;
        }
        if (profile.display.useResolution === undefined) {
            profile.display.useResolution = false;
        }

        if (profile.display.refreshRate === undefined) {
            profile.display.refreshRate = -1;
        }
        if (profile.display.xResolution === undefined) {
            profile.display.xResolution = -1;
        }
        if (profile.display.yResolution === undefined) {
            profile.display.yResolution = -1;
        }

        if (profile.webcam === undefined) {
            profile.webcam = {
                useStatus: false,
                status: true,
            };
        }

        if (profile.webcam.useStatus === undefined) {
            profile.webcam.useStatus = false;
        }

        if (profile.webcam.status === undefined) {
            profile.webcam.status = true;
        }

        if (profile.fan === undefined) {
            profile.fan = {
                useControl: true,
                fanProfile: 'Balanced',
                minimumFanspeed: 0,
                maximumFanspeed: 100,
                offsetFanspeed: 0,
                customFanCurve: customFanPreset,
            };
        } else {
            profile.fan.useControl = true;
            if (profile.fan.minimumFanspeed === undefined) {
                profile.fan.minimumFanspeed = 0;
            }
            if (profile.fan.maximumFanspeed === undefined) {
                profile.fan.maximumFanspeed = 100;
            }
            if (profile.fan.offsetFanspeed === undefined) {
                profile.fan.offsetFanspeed = 0;
            }
            if (profile.fan.customFanCurve === undefined) {
                profile.fan.customFanCurve = customFanPreset;
            }
        }

        const defaultODMProfileName: string = ODMProfileWorker.getDefaultODMPerformanceProfile(dev);
        const availableODMProfiles: string[] = ODMProfileWorker.getAvailableODMPerformanceProfiles(dev);
        if (profile.odmProfile === undefined || !availableODMProfiles.includes(profile.odmProfile.name)) {
            profile.odmProfile = {
                name: defaultODMProfileName,
            };
        }

        if (profile.odmProfile.name === undefined) {
            profile.odmProfile.name = defaultODMProfileName;
        }

        const tdpInfo: TDPInfo[] = [];
        TuxedoIOAPI.getTDPInfo(tdpInfo);
        if (profile.odmPowerLimits === undefined || profile.odmPowerLimits.tdpValues === undefined) {
            profile.odmPowerLimits = { tdpValues: [] };
        }

        const nrMissingValues: number = tdpInfo?.length - profile.odmPowerLimits.tdpValues?.length;
        if (nrMissingValues > 0) {
            profile.odmPowerLimits.tdpValues = profile.odmPowerLimits.tdpValues.concat(
                tdpInfo.slice(-nrMissingValues).map((e: TDPInfo): number => e.max),
            );
        }

        if (profile.nvidiaPowerCTRLProfile === undefined) {
            profile.nvidiaPowerCTRLProfile = { cTGPOffset: 0 };
        }

        if (profile.nvidiaPowerCTRLProfile.cTGPOffset === CTGPOffsetConfig.MaxOffset) {
            profile.nvidiaPowerCTRLProfile.cTGPOffset = this.maximumCTGPOffset;
        }

        if (profile.nvidiaPowerCTRLProfile.cTGPOffset === undefined) {
            profile.nvidiaPowerCTRLProfile.cTGPOffset = 0;
        }

        return profile;
    }

    private async getMaxCTGPOffset(): Promise<number | undefined> {
        let maxCTGPOffset: number | undefined = undefined;

        try {
            const defaultTGP = parseInt(
                await spawnCmdAsync('nvidia-smi', ['--query-gpu=power.default_limit', '--format=noheader,nounits'], {}),
            );
            const maximumTGP = parseInt(
                await spawnCmdAsync('nvidia-smi', ['--query-gpu=power.max_limit', '--format=noheader,nounits'], {}),
            );
            if (!isNaN(defaultTGP) && !isNaN(maximumTGP)) {
                maxCTGPOffset = maximumTGP - defaultTGP;
                if (maxCTGPOffset < 0) {
                    maxCTGPOffset = 0;
                }
            }
        } catch (_err: unknown) {
            // expected to fail and leave as is if not possible
        }

        return maxCTGPOffset;
    }
}
