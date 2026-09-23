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
