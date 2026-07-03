export enum LegacyDefaultProfileIDs {
    Default = '__legacy_default__',
    CoolAndBreezy = '__legacy_cool_and_breezy__',
    PowersaveExtreme = '__legacy_powersave_extreme__',
}

export enum DefaultProfileIDs {
    MaxEnergySave = '__profile_max_energy_save__',
    Quiet = '__profile_silent__',
    Office = '__office__',
    QuietGaming = '__profile_quiet_gaming__',
    Gaming = '__profile_gaming__',
    WorkQuietHighPerformance = '__profile_quiet_high_performance_work__',
    WorkMaxPerformance = '__profile_max_performance_work__',
    Mobile = '__profile_mobile__',
    HighPerformance = '__high_performance__',
}

export const defaultCustomProfileID = '__default_custom_profile__';
export const defaultMobileCustomProfileID = '__default_mobile_custom_profile__';

export interface IProfileTextMappings {
    name: string;
    description: string;
}
