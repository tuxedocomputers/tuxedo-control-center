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

class NB01Device : public DeviceInterface {
public:
    NB01Device(IO &io) : DeviceInterface(io) { }

    virtual bool Identify(bool &identified) {
        int result;
        int ret = io->IoctlCall(R_HWCHECK_CL, result);
        identified = result == 1;
        return ret;
    }

    virtual bool DeviceInterfaceIdStr(std::string &interfaceIdStr) {
        return io->IoctlCall(R_CL_HW_IF_STR, interfaceIdStr, 50);
    }

    virtual bool DeviceModelIdStr(std::string &modelIdStr) {
        return false;
    }

    virtual bool SetEnableModeSet(bool enabled) {
        // Nothing to do (..yet)
        return true;
    }

    virtual bool GetFansMinSpeed(int &minSpeed) {
        minSpeed = 20;
        return true;
    }

    virtual bool GetFansOffAvailable(bool &offAvailable) {
        offAvailable = true;
        return true;
    }

    virtual bool GetNumberFans(int &nrFans) {
        nrFans = 3;
        return true;
    }

    virtual bool SetFansAuto() {
        int argument = 0;
        argument |= 1;
        argument |= 1 << 0x01;
        argument |= 1 << 0x02;
        argument |= 1 << 0x03;
        return io->IoctlCall(W_CL_FANAUTO, argument);
    }

    virtual bool SetFanSpeedPercent(const int fanNr, const int fanSpeedPercent) {
        int argument = 0;
        int fanSpeedRaw[3];
        int ret;

        if (fanNr < 0 || fanNr >= 3) { return false; }
        if (fanSpeedPercent < 0 || fanSpeedPercent > 100) { return false; }

        for (int i = 0; i < 3; ++i) {
            if (i == fanNr) {
                fanSpeedRaw[i] = (int) std::round(fanSpeedPercent * 0xff / 100.0);
            } else {
                ret = GetFanSpeedRaw(i, fanSpeedRaw[i]);
                if (!ret) { return false; }
            }
        }
        argument |= (fanSpeedRaw[0] & 0xff);
        argument |= (fanSpeedRaw[1] & 0xff) << 0x08;
        argument |= (fanSpeedRaw[2] & 0xff) << 0x10;
        return io->IoctlCall(W_CL_FANSPEED, argument);
    }

    virtual bool GetFanSpeedPercent(const int fanNr, int &fanSpeedPercent) {
        int fanSpeedRaw;
        int ret = GetFanSpeedRaw(fanNr, fanSpeedRaw);
        if (!ret) { return false; }
        fanSpeedPercent = std::round((fanSpeedRaw / (float) MAX_FAN_SPEED) * 100);
        return ret;
    }

    virtual bool GetFanSpeedRPM(const int fanNr, int &fanSpeedRPM) {
        // Not implemented
        return false;
    }

    virtual bool GetFanTemperature(const int fanNr, int &temperatureCelcius) {
        int fanInfo;
        int ret = GetFanInfo(fanNr, fanInfo);
        if (!ret) { return false; }
        // Explicitly use temp2 since more consistently implemented
        //int fanTemp1 = (int8_t) ((fanInfo >> 0x08) & 0xff);
        int fanTemp2 = (int8_t) ((fanInfo >> 0x10) & 0xff);
        temperatureCelcius = fanTemp2;
        // If a fan is not available a low value is read out
        if (fanTemp2 <= 1) { ret = false; }
        return ret;
    }

    virtual bool SetWebcam(const bool status) {
        int argument = status ? 1 : 0;
        return io->IoctlCall(W_CL_WEBCAM_SW, argument);
    }

    virtual bool GetWebcam(bool &status) {
        int webcamStatus = 0;
        int ret = io->IoctlCall(R_CL_WEBCAM_SW, webcamStatus);
        status = webcamStatus == 1 ? true : false;
        return ret;
    }

    virtual bool GetAvailableODMPerformanceProfiles(std::vector<std::string> &profiles) {
        profiles.clear();
        profiles.push_back(PERF_PROF_STR_QUIET);
        profiles.push_back(PERF_PROF_STR_POWERSAVE);
        profiles.push_back(PERF_PROF_STR_ENTERTAINMENT);
        profiles.push_back(PERF_PROF_STR_PERFORMANCE);
        return true;
    }

    virtual bool SetODMPerformanceProfile(std::string performanceProfile) {
        bool result = false;
        bool perfProfileExists = clevoPerformanceProfilesToArgument.find(performanceProfile) != clevoPerformanceProfilesToArgument.end();
        if (perfProfileExists) {
            int perfProfileArgument = clevoPerformanceProfilesToArgument.at(performanceProfile);
            result = io->IoctlCall(W_CL_PERF_PROFILE, perfProfileArgument);
        }
        return result;
    }

    virtual bool GetDefaultODMPerformanceProfile(std::string &profileName) {
        profileName = "performance";
        return true;
    }

    virtual bool GetNumberTDPs(int &nrTDPs) { return false; }
    virtual bool GetTDPDescriptors(std::vector<std::string> &tdpDescriptors) { return false; }
    virtual bool GetTDPMin(const int tdpIndex, int &minValue) { return false; }
    virtual bool GetTDPMax(const int tdpIndex, int &maxValue) { return false; }
    virtual bool SetTDP(const int tdpIndex, int tdpValue) { return false; }
    virtual bool GetTDP(const int tdpIndex, int &tdpValue) { return false; }

private:
    const int MAX_FAN_SPEED = 0xff;
    const std::string PERF_PROF_STR_QUIET = "quiet";
    const std::string PERF_PROF_STR_POWERSAVE = "power_saving";
    const std::string PERF_PROF_STR_PERFORMANCE = "performance";
    const std::string PERF_PROF_STR_ENTERTAINMENT = "entertainment";

    const std::map<std::string, int> clevoPerformanceProfilesToArgument = {
        { PERF_PROF_STR_QUIET,          0x00 },
        { PERF_PROF_STR_POWERSAVE,      0x01 },
        { PERF_PROF_STR_PERFORMANCE,    0x02 },
        { PERF_PROF_STR_ENTERTAINMENT,  0x03 }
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

    bool GetFanSpeedRaw(const int fanNr, int &fanSpeedRaw) {
        int fanInfo;
        int ret = GetFanInfo(fanNr, fanInfo);
        fanSpeedRaw = fanInfo & 0xff;
        return ret;
    }
};
