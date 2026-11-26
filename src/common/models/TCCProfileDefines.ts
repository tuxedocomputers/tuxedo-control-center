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

export enum LegacyDefaultProfileIDs {
    Default = '__legacy_default__',
    CoolAndBreezy = '__legacy_cool_and_breezy__',
    PowersaveExtreme = '__legacy_powersave_extreme__',
}

export enum DefaultProfileIDs {
    // Old device specific defaults
    MaxEnergySave = '__profile_max_energy_save__',
    Quiet = '__profile_silent__',
    Office = '__office__',
    HighPerformance = '__high_performance__',
    // Extended device specific defaults
    Mobile = '__profile_mobile__',
    QuietWorkstation = '__profile_quiet_workstation__',
    QuietGaming = '__profile_quiet_gaming__',
    Gaming = '__profile_gaming__',
    MaxPerformance = '__profile_max_performance__',
}

export const defaultCustomProfileID = '__default_custom_profile__';
export const defaultMobileCustomProfileID = '__default_mobile_custom_profile__';

export interface IProfileTextMappings {
    name: string;
    description: string;
}
