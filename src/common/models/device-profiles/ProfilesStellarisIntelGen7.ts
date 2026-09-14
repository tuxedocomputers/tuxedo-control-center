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
import { ITccProfile } from '../TccProfile';
import { ITccSettings } from '../TccSettings';
import { DeviceSetup } from './DeviceSetup';

const mobile: ITccProfile = {
    id: DefaultProfileIDs.Mobile,
    name: 'Mobile',
    description: '',
    display: {
        brightness: 100,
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

const workstationMaxPerformance: ITccProfile = {
    id: DefaultProfileIDs.WorkMaxPerformance,
    name: 'Workstation Max Performance',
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
        fanProfile: 'Silent',
        minimumFanspeed: 0,
        maximumFanspeed: 80,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [120, 160, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 75 },
};

const workstationQuietHighPerformance: ITccProfile = {
    id: DefaultProfileIDs.WorkQuietHighPerformance,
    name: 'Workstation Quiet High Performance',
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
    odmPowerLimits: { tdpValues: [80, 160, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 75 },
};

const gaming: ITccProfile = {
    id: DefaultProfileIDs.Gaming,
    name: 'Gaming',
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
        maximumFanspeed: 100,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [55, 80, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 50 },
};

const quietGaming: ITccProfile = {
    id: DefaultProfileIDs.QuietGaming,
    name: 'Quiet Gaming',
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
        maximumFanspeed: 55,
        offsetFanspeed: 0,
        customFanCurve: customFanPreset,
    },
    odmProfile: { name: 'overboost' },
    odmPowerLimits: { tdpValues: [35, 45, 420] },
    nvidiaPowerCTRLProfile: { cTGPOffset: 0 },
};

const deviceSettings: ITccSettings = {
    fahrenheit: false,
    stateMap: {
        power_ac: workstationQuietHighPerformance.id,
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
            gaming.nvidiaPowerCTRLProfile !== undefined &&
            quietGaming.nvidiaPowerCTRLProfile !== undefined
        ) {
            if (devID.nvidiaDGPUModelName.includes('5070')) {
                // Default power limit 65W
                gaming.nvidiaPowerCTRLProfile.cTGPOffset = 50;
                quietGaming.nvidiaPowerCTRLProfile.cTGPOffset = 0;
            } else if (devID.nvidiaDGPUModelName.includes('5080')) {
                // Assumed default power limit 80W
                gaming.nvidiaPowerCTRLProfile.cTGPOffset = 70;
                quietGaming.nvidiaPowerCTRLProfile.cTGPOffset = 0;
            } else if (devID.nvidiaDGPUModelName.includes('5090')) {
                // Assumed default power limit 95W
                gaming.nvidiaPowerCTRLProfile.cTGPOffset = 55;
                quietGaming.nvidiaPowerCTRLProfile.cTGPOffset = 0;
            }
        }
        return [mobile, workstationMaxPerformance, workstationQuietHighPerformance, gaming, quietGaming];
    },
    getCustomProfiles: (devID) => [],
    getConfig: (devID) => deviceSettings,
};

export default setup;
