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

#include "../libasricore/AsrCore.h"
#include "../libasricore/AsrError.h"
#include <dlfcn.h>
#include <iostream>

#define dlsym_map(handle, func)     lib.func = reinterpret_cast<typeof(lib.func)>(dlsym(handle, #func))

void DisplayError(unsigned long ErrorCode)
{
	for (unsigned int i = 0; i < ASRILIB_ERRCODE_NUM; i++)
	{
		if (ASRILIB_ERRCODE_MAPPING[i].ErrorCode == ErrorCode)
		{
			printf("%s(0x%08lX)\n", ASRILIB_ERRCODE_MAPPING[i].Message, ErrorCode);
			return;
		}
	}
	printf("UNKNOWN_ERROR(0x%08lX)\n", ErrorCode);
}

class AsriCoreDevice : public DeviceInterface {
public:
    AsriCoreDevice(IO &io) : DeviceInterface(io) {

        this->libInitSuccess = false;
        if (this->loadAsriCoreLib()) {
            if (lib.AsrLibDllInit()) {
                this->libInitSuccess = true;
            }
        }
    }

    ~AsriCoreDevice() {
        if (this->libInitSuccess) {
            lib.AsrLibDllUnInit();
        }

        if (this->libHandle) {
            dlclose(this->libHandle);
        }
    }

    /**
     * Checks for compatibility
     * - Library init success
     * - Custom fan mode 0 available => used for manual fan control
     * - Smart fan mode 2 available and number args check => used for auto (EC) fan control
     * - Fan temp read success
     * - Fan speed read success
     */
    virtual bool Identify(bool &identified) {
        if (!libInitSuccess) {
            identified = false;
            return true;
        }

        uint8_t sioNum = 0;
        uint8_t fanModeSupport = 0;
        lib.AsrLibGetFANModeSupport(fanName.data(), &fanModeSupport);
        bool requiredFanModes = (fanModeSupport & ASR_FAN_MODE0_MASK) &&
                                (fanModeSupport & ASR_FAN_MODE2_MASK);
        if (!requiredFanModes) {
            identified = false;
            return true;
        }
        lib.AsrLibGetWhichIOToBeUse(0x1A, fanName.data(), &sioNum);
        switch (sioNum) {
            case 2:
            case 3:
            case 5:
            case 6:
            case 7:
            case 9:
                break;
            default:
                identified = false;
                return true;
        }

        int dummy;
        bool statusTemp = this->GetFanTemperature(0, dummy);
        bool statusSpeed = this->GetFanSpeedPercent(0, dummy);
        if (!statusTemp || !statusSpeed) {
            identified = false;
            return true;
        }

        identified = true;
        return true;
    }

    virtual bool DeviceInterfaceIdStr(std::string &interfaceIdStr) {
        interfaceIdStr = "asricore";
        return true;
    }

    virtual bool DeviceModelIdStr(std::string &modelIdStr) {
        return false;
    }

    virtual bool SetEnableModeSet(bool enabled) { return true; }

    virtual bool GetFansMinSpeed(int &minSpeed) {
        minSpeed = 25;
        return true;
    }

    virtual bool GetFansOffAvailable(bool &offAvailable) {
        offAvailable = true;
        return true;
    }

    virtual bool GetNumberFans(int &nrFans) {
        nrFans = 1;
        return true;
    }

    virtual bool SetFansAuto() {
        // Should work for the checked compatible devices with 11 parameters
        std::vector<uint8_t> standardConfig = { 0x02, 0x3C, 0x59, 0x4B, 0x7F, 0x55, 0xA5, 0x5F, 0xD8, 0x64, 0xFF };

        return lib.AsrLibSetFANConfig(fanName.data(), standardConfig.data(), standardConfig.size(), ASR_USAGE_CUSTOMER);
    }

    virtual bool SetFanSpeedPercent(const int fanNr, const int fanSpeedPercent) {
        uint8_t *fanConfig = new uint8_t[2]{ 0 };

        if (!libInitSuccess) {
            return false;
        }

        fanConfig[0] = 0;
        fanConfig[1] = round(fanSpeedPercent * 255 / 100);
        if (fanNr == 0) {
            if (lib.AsrLibSetFANConfig(fanName.data(), fanConfig, 2, ASR_USAGE_CUSTOMER)) {
                return true;
            } else {
                DisplayError(lib.AsrLibDllGetLastError());
            }
        }

        return false;
    }

    virtual bool GetFanSpeedPercent(const int fanNr, int &fanSpeedPercent) {
        uint16_t fanSpeedRpm = 0;

        if (!libInitSuccess) {
            return false;
        }

        if (fanNr == 0) {
            if (lib.AsrLibGetFanSpeed(fanNameSpeed.data(), &fanSpeedRpm, ASR_USAGE_CUSTOMER)) {
                fanSpeedPercent = round(fanSpeedRpm * 100 / 4000);
                if (fanSpeedPercent > 100) {
                    fanSpeedPercent = 100;
                }
                return true;
            } else {
                DisplayError(lib.AsrLibDllGetLastError());
            }
        }

        return false;
    }

    virtual bool GetFanTemperature(const int fanNr, int &temperatureCelcius) {
        float tempValue;

        if (!libInitSuccess) {
            return false;
        }

        if (fanNr == 0) {
            if (lib.AsrLibGetTemperature(tempNameCPU.data(), &tempValue, ASR_USAGE_CUSTOMER)) {
                temperatureCelcius = round(tempValue);
                return true;
            } else {
                DisplayError(lib.AsrLibDllGetLastError());
            }
        }
        return false;
    }

    virtual bool SetWebcam(const bool status) { return false; }
    virtual bool GetWebcam(bool &status) { return false; }
    virtual bool GetAvailableODMPerformanceProfiles(std::vector<std::string> &profiles) { return false; }
    virtual bool SetODMPerformanceProfile(std::string performanceProfile) { return false; }
    virtual bool GetDefaultODMPerformanceProfile(std::string &profileName) { return false; }
    virtual bool GetNumberTDPs(int &nrTDPs) { return false; }
    virtual bool GetTDPDescriptors(std::vector<std::string> &tdpDescriptors) { return false; }
    virtual bool GetTDPMin(const int tdpIndex, int &minValue) { return false; }
    virtual bool GetTDPMax(const int tdpIndex, int &maxValue) { return false; }
    virtual bool SetTDP(const int tdpIndex, int tdpValue) { return false; }
    virtual bool GetTDP(const int tdpIndex, int &tdpValue) { return false; }

private:
    bool libInitSuccess;
    void *libHandle = NULL;

    std::string fanName = "FAN1";
    std::string fanNameSpeed = "FAN1 Speed";
    std::string tempNameCPU = "CPU Temperature";

    bool loadAsriCoreLib() {
        std::string libName = "libAsriCore-x86_64.so";

        // Dynamic loading of library
        libHandle = dlopen(libName.data(), RTLD_LAZY | RTLD_GLOBAL);
        if (!libHandle) {
            return false;
        }

        // Save references to used functions
        dlsym_map(libHandle, AsrLibDllInit);
        dlsym_map(libHandle, AsrLibDllUnInit);
        dlsym_map(libHandle, AsrLibDllGetLastError);
        dlsym_map(libHandle, AsrLibGetTemperature);
        dlsym_map(libHandle, AsrLibGetFanSpeed);
        dlsym_map(libHandle, AsrLibGetFANConfig);
        dlsym_map(libHandle, AsrLibSetFANConfig);
        dlsym_map(libHandle, AsrLibGetWhichIOToBeUse);
        dlsym_map(libHandle, AsrLibGetFANModeSupport);

        return true;
    }

    // Signatures from header file (AsrCore.h)
    struct LibFuncs {
        bool (*AsrLibDllInit)();
        bool (*AsrLibDllUnInit)();
        unsigned long (*AsrLibDllGetLastError)();
        bool (*AsrLibGetTemperature)(char *TemperatureName, float *Value, unsigned char Usage);
        bool (*AsrLibGetFanSpeed)(char *FanName, unsigned short *Value, unsigned char Usage);
        bool (*AsrLibGetFANConfig)(char *FanName, unsigned char *FANConfig, unsigned char *ParameterCount, unsigned char Usage);
        bool (*AsrLibSetFANConfig)(char *FanName, unsigned char *FANConfig, unsigned char ParameterCount, unsigned char Usage);
        void (*AsrLibGetWhichIOToBeUse)(unsigned char MethodGroup, char *FunName, unsigned char *IONum);
        void (*AsrLibGetFANModeSupport)(char *FanName, unsigned char *FANModeSupport);
    } lib;
};
