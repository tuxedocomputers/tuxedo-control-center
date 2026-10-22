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
import { DeviceID, TUXEDODevice } from '../DefaultProfiles';
import { ITccProfile } from '../TccProfile';
import { ITccSettings } from '../TccSettings';

export interface DeviceSetup {
    getFixedProfiles: (devID: DeviceID) => ITccProfile[];
    getCustomProfiles: (devID: DeviceID) => ITccProfile[];
    getConfig: (devID: DeviceID) => ITccSettings;
}
export const deviceSetupMap: Map<TUXEDODevice, DeviceSetup> = new Map();

import profilesStellarisIntelGen7 from './ProfilesStellarisIntelGen7';

deviceSetupMap.set(TUXEDODevice.STELLARIS16I07, profilesStellarisIntelGen7);
deviceSetupMap.set(TUXEDODevice.STELLARIS16I08_IPS, profilesStellarisIntelGen7);
deviceSetupMap.set(TUXEDODevice.STELLARIS16I08_MLED, profilesStellarisIntelGen7);
deviceSetupMap.set(TUXEDODevice.STELLARIS16I08_OLED, profilesStellarisIntelGen7);
