/*!
 * Copyright (c) 2020-2026 TUXEDO Computers GmbH <tux@tuxedocomputers.com>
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
#pragma once

class NB02Device : public DeviceInterface {
public:
    NB02Device(IO &io) : DeviceInterface(io) { }

    virtual bool Identify(bool &identified) {
        int result;
        int ret = io->IoctlCall(R_HWCHECK_UW, result);
        identified = result == 1;
        return ret;
    }

    virtual bool DeviceInterfaceIdStr(std::string &interfaceIdStr) {
        interfaceIdStr = "uniwill";
        return true;
    }

    virtual bool DeviceModelIdStr(std::string &modelIdStr) {
        int32_t modelId;
        modelIdStr = "";
        bool success = io->IoctlCall(R_UW_MODEL_ID, modelId);
        if (success) {
            modelIdStr = std::to_string(modelId);
        }
        return success;
    }

    virtual bool SetEnableModeSet(bool enabled) {
        int enabledSet = enabled ? 0x01 : 0x00;
        return io->IoctlCall(W_UW_MODE_ENABLE, enabledSet);
    }

    virtual bool GetFansMinSpeed(int &minSpeed) {
        return io->IoctlCall(R_UW_FANS_MIN_SPEED, minSpeed);
    }

    virtual bool GetFansOffAvailable(bool &offAvailable) {
        int result;
        int ret = io->IoctlCall(R_UW_FANS_OFF_AVAILABLE, result);
        offAvailable = result == 1;
        return ret;
    }

    virtual bool GetNumberFans(int &nrFans) {
        nrFans = 2;
        return true;
    }

    virtual bool SetFansAuto() {
        return io->IoctlCall(W_UW_FANAUTO);
    }

    virtual bool SetFanSpeedPercent(const int fanNr, const int fanSpeedPercent) {
        int fanSpeedRaw = (int) std::round(MAX_FAN_SPEED * fanSpeedPercent / 100.0);
        bool result;

        switch (fanNr) {
            case 0:
                result = io->IoctlCall(W_UW_FANSPEED, fanSpeedRaw);
                break;
            case 1:
                result = io->IoctlCall(W_UW_FANSPEED2, fanSpeedRaw);
                break;
            default:
                result = false;
                break;
        }

        return result;
    }

    virtual bool GetFanSpeedPercent(const int fanNr, int &fanSpeedPercent) {
        int fanSpeedRaw;
        bool result;

        switch (fanNr) {
            case 0:
                result = io->IoctlCall(R_UW_FANSPEED, fanSpeedRaw);
                break;
            case 1:
                result = io->IoctlCall(R_UW_FANSPEED2, fanSpeedRaw);
                break;
            default:
                result = false;
                break;
        }

        fanSpeedPercent = (int) std::round(fanSpeedRaw * 100.0 / MAX_FAN_SPEED);

        return result;
    }

    virtual bool GetFanSpeedRPM(const int fanNr, int &fanSpeedRPM) {
        // Not implemented
        return false;
    }

    virtual bool GetFanTemperature(const int fanNr, int &temperatureCelcius) {
        int temp = 0;
        bool result;

        switch (fanNr) {
            case 0:
                result = io->IoctlCall(R_UW_FAN_TEMP, temp);
                break;
            case 1:
                result = io->IoctlCall(R_UW_FAN_TEMP2, temp);
                break;
            default:
                result = false;
                break;
        }

        temperatureCelcius = temp;

        // Also use known set value (0x00) from tccwmi to detect no temp/fan
        if (temp == 0) result = false;

        return result;
    }

    virtual bool SetWebcam(const bool status) {
        // Not implemented
        return false;
    }

    virtual bool GetWebcam(bool &status) {
        // Not implemented
        return false;
    }

    virtual bool GetAvailableODMPerformanceProfiles(std::vector<std::string> &profiles) {
        int nrProfiles = 0;
        profiles.clear();
        bool result = io->IoctlCall(R_UW_PROFS_AVAILABLE, nrProfiles);
        if (nrProfiles < 2) {
            result = false;
        }
        if (nrProfiles >= 2) {
            profiles.push_back(PERF_PROF_STR_BALANCED);
            profiles.push_back(PERF_PROF_STR_ENTHUSIAST);
        }
        if (nrProfiles >= 3) {
            profiles.push_back(PERF_PROF_STR_OVERBOOST);
        }
        return result;
    }

    virtual bool SetODMPerformanceProfile(std::string performanceProfile) {
        bool result = false;
        bool perfProfileExists = uniwillPerformanceProfilesToArgument.find(performanceProfile) != uniwillPerformanceProfilesToArgument.end();
        if (perfProfileExists) {
            int32_t perfProfileArgument = uniwillPerformanceProfilesToArgument.at(performanceProfile);
            result = io->IoctlCall(W_UW_PERF_PROF, perfProfileArgument);
        }
        return result;
    }

    virtual bool GetDefaultODMPerformanceProfile(std::string &profileName) {
        int nrProfiles = 0;
        int nrTDPs = 0;

        bool result = io->IoctlCall(R_UW_PROFS_AVAILABLE, nrProfiles);
        if (result && nrProfiles > 0) {
            GetNumberTDPs(nrTDPs);
            if (nrTDPs > 0) {
                // LEDs only case (default to LEDs off)
                profileName = PERF_PROF_STR_OVERBOOST;
            } else {
                if (nrProfiles > 2) {
                    profileName = PERF_PROF_STR_OVERBOOST;
                } else {
                    profileName = PERF_PROF_STR_ENTHUSIAST;
                }
            }
        } else {
            result = false;
        }
        return result;
    }

    virtual bool GetNumberTDPs(int &nrTDPs) {
        // Check return status of getters to figure out how many
        // TDPs are configurable
        for (int i = 2; i >= 0; --i) {
            int status = 0;
            bool success = GetTDPMin(i, status);
            if (success && status >= 0) {
                nrTDPs = i + 1;
                break;
            }
        }

        return true;
    }

    virtual bool GetTDPDescriptors(std::vector<std::string> &tdpDescriptors) {
        int nrTDPs = 0;
        bool result = this->GetNumberTDPs(nrTDPs);
        if (nrTDPs >= 1) {
            tdpDescriptors.push_back("pl1");
        }
        if (nrTDPs >= 2) {
            tdpDescriptors.push_back("pl2");
        }
        if (nrTDPs >= 3) {
            tdpDescriptors.push_back("pl4");
        }
        return result;
    }

    virtual bool GetTDPMin(const int tdpIndex, int &minValue) {
        const unsigned long ioctl_tdp_min[] = { R_UW_TDP0_MIN, R_UW_TDP1_MIN, R_UW_TDP2_MIN };
        if (tdpIndex < 0 || tdpIndex > 2) {
            return -EINVAL;
        }
        return io->IoctlCall(ioctl_tdp_min[tdpIndex], minValue);
    }

    virtual bool GetTDPMax(const int tdpIndex, int &maxValue) {
        const unsigned long ioctl_tdp_max[] = { R_UW_TDP0_MAX, R_UW_TDP1_MAX, R_UW_TDP2_MAX };
        if (tdpIndex < 0 || tdpIndex > 2) {
            return -EINVAL;
        }
        return io->IoctlCall(ioctl_tdp_max[tdpIndex], maxValue);
    }

    virtual bool SetTDP(const int tdpIndex, int tdpValue) {
        const unsigned long ioctl_tdp_set[] = { W_UW_TDP0, W_UW_TDP1, W_UW_TDP2 };
        if (tdpIndex < 0 || tdpIndex > 2) {
            return -EINVAL;
        }
        return io->IoctlCall(ioctl_tdp_set[tdpIndex], tdpValue);
    }

    virtual bool GetTDP(const int tdpIndex, int &tdpValue) {
        const unsigned long ioctl_tdp_get[] = { R_UW_TDP0, R_UW_TDP1, R_UW_TDP2 };
        if (tdpIndex < 0 || tdpIndex > 2) {
            return -EINVAL;
        }
        return io->IoctlCall(ioctl_tdp_get[tdpIndex], tdpValue);
    }

private:
    const int MAX_FAN_SPEED = 0xc8;
    const std::string PERF_PROF_STR_BALANCED = "power_save";
    const std::string PERF_PROF_STR_ENTHUSIAST = "enthusiast";
    const std::string PERF_PROF_STR_OVERBOOST = "overboost";

    const std::map<std::string, int> uniwillPerformanceProfilesToArgument = {
        { PERF_PROF_STR_BALANCED,       0x01 },
        { PERF_PROF_STR_ENTHUSIAST,     0x02 },
        { PERF_PROF_STR_OVERBOOST,      0x03 }
    };

    bool GetFanInfo(int fanNr, int &fanInfo) {
        if (fanNr < 0 || fanNr >= 3) return false;
        bool result = false;
        int argument = 0;
        if (fanNr == 0) {
            result = io->IoctlCall(R_CL_FANINFO1, argument);
        } else if (fanNr == 1) {
            result = io->IoctlCall(R_CL_FANINFO2, argument);
        } else if (fanNr == 2) {
            result = io->IoctlCall(R_CL_FANINFO3, argument);
        } else if (fanNr == 3) {
            // result = IoctlCall(R_CL_FANINFO4, argument);
        }

        fanInfo = argument;
        return result;
    }
};
