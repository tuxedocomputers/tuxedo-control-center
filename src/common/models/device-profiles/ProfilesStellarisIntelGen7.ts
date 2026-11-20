/*!
 * Copyright (c) 2026 TUXEDO Computers GmbH <tux@tuxedocomputers.com>
 *
 * This file is part of TUXEDO Control Center.
 *
 * TUXEDO Control Center is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * TUXEDO Control Center is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with TUXEDO Control Center.  If not, see <https://www.gnu.org/licenses/>.
 */
import { DefaultProfileIDs, LegacyDefaultProfileIDs } from '../TCCProfileDefines';
import { customFanPreset } from '../TccFanTable';
import { CTGPOffsetConfig, ITccProfile } from '../TccProfile';
import { ITccSettings } from '../TccSettings';
import { DeviceSetup } from './DeviceSetup';

const mobile: ITccProfile = {
    id: DefaultProfileIDs.Mobile,
    name: '',
    description: '',
    display: {
        brightness: 30,
        useBrightness: false,
        refreshRate: 60,
        useRefRate: true,
        xResolution: -1,
        yResolution: -1,
        useResolution: false,
    },
    cpu: {
        onlineCores: undefined,
        useMaxPerfGov: false,
        scalingMinFrequency: undefined,
        scalingMaxFrequency: undefined,
        governor: 'powersave', // unused: see CpuWorker.ts->applyCpuProfile(...)
        energyPerformancePreference: 'balance_performance',
        noTurbo: false,
    },
    webcam: {
        status: true,
        useStatus: true,
    },
    fan: {
        useControl: true,
        fanProfile: 'Silent',
        minimumFanspeed: 0,
        maximumFanspeed: 40,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [15, 25, 45] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 25 },
};

const quietWorkstation: ITccProfile = {
    id: DefaultProfileIDs.QuietWorkstation,
    name: '',
    description: '',
    display: {
        brightness: 100,
        useBrightness: false,
        refreshRate: 240,
        useRefRate: true,
        xResolution: -1,
        yResolution: -1,
        useResolution: false,
    },
    cpu: {
        onlineCores: undefined,
        useMaxPerfGov: false,
        scalingMinFrequency: undefined,
        scalingMaxFrequency: undefined,
        governor: 'powersave', // unused: see CpuWorker.ts->applyCpuProfile(...)
        energyPerformancePreference: 'balance_performance',
        noTurbo: false,
    },
    webcam: {
        status: true,
        useStatus: true,
    },
    fan: {
        useControl: true,
        fanProfile: 'Quiet',
        minimumFanspeed: 0,
        maximumFanspeed: 45,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [80, 120, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 0 },
};

const quietGaming: ITccProfile = {
    id: DefaultProfileIDs.QuietGaming,
    name: '',
    description: '',
    display: {
        brightness: 100,
        useBrightness: false,
        refreshRate: 240,
        useRefRate: true,
        xResolution: -1,
        yResolution: -1,
        useResolution: false,
    },
    cpu: {
        onlineCores: undefined,
        useMaxPerfGov: false,
        scalingMinFrequency: undefined,
        scalingMaxFrequency: undefined,
        governor: 'powersave', // unused: see CpuWorker.ts->applyCpuProfile(...)
        energyPerformancePreference: 'balance_performance',
        noTurbo: false,
    },
    webcam: {
        status: true,
        useStatus: true,
    },
    fan: {
        useControl: true,
        fanProfile: 'Quiet',
        minimumFanspeed: 0,
        maximumFanspeed: 45,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [30, 45, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 0 },
};

const maxPerformance: ITccProfile = {
    id: DefaultProfileIDs.MaxPerformance,
    name: '',
    description: '',
    display: {
        brightness: 100,
        useBrightness: false,
        refreshRate: 240,
        useRefRate: true,
        xResolution: -1,
        yResolution: -1,
        useResolution: false,
    },
    cpu: {
        onlineCores: undefined,
        useMaxPerfGov: false,
        scalingMinFrequency: undefined,
        scalingMaxFrequency: undefined,
        governor: 'powersave', // unused: see CpuWorker.ts->applyCpuProfile(...)
        energyPerformancePreference: 'balance_performance',
        noTurbo: false,
    },
    webcam: {
        status: true,
        useStatus: true,
    },
    fan: {
        useControl: true,
        fanProfile: 'Balanced',
        minimumFanspeed: 0,
        maximumFanspeed: 90,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [120, 160, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: CTGPOffsetConfig.MaxOffset },
};

const deviceSettings: ITccSettings = {
    fahrenheit: false,
    stateMap: {
        power_ac: maxPerformance.id,
        power_bat: mobile.id,
    },
    shutdownTime: null,
    cpuSettingsEnabled: true,
    fanControlEnabled: true,
    keyboardBacklightControlEnabled: true,
    ycbcr420Workaround: [],
    chargingProfile: null,
    chargingPriority: null,
    keyboardStates: [],
    lightbarStates: null,
};

const setup: DeviceSetup = {
    getFixedProfiles: (devID) => {
        if (
            devID.nvidiaDGPUModelName !== undefined &&
            quietWorkstation.nvidiaPowerCTRLProfile !== undefined &&
            quietGaming.nvidiaPowerCTRLProfile !== undefined
        ) {
            if (devID.nvidiaDGPUModelName.includes('5070')) {
                // Default power limit 65W
                quietWorkstation.nvidiaPowerCTRLProfile.cTGPOffset = 25;
                quietGaming.nvidiaPowerCTRLProfile.cTGPOffset = 25;
            } else if (devID.nvidiaDGPUModelName.includes('5080')) {
                // Assumed default power limit 80W
                quietWorkstation.nvidiaPowerCTRLProfile.cTGPOffset = 10;
                quietGaming.nvidiaPowerCTRLProfile.cTGPOffset = 10;
            } else if (devID.nvidiaDGPUModelName.includes('5090')) {
                // Assumed default power limit 95W
                quietWorkstation.nvidiaPowerCTRLProfile.cTGPOffset = 0;
                quietGaming.nvidiaPowerCTRLProfile.cTGPOffset = 0;
            }
        }
        return [mobile, quietWorkstation, quietGaming, maxPerformance];
    },
    getCustomProfiles: (devID) => [],
    getConfig: (devID) => deviceSettings,
};

export default setup;
