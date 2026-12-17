/*!
 * Copyright (c) 2020-2022 TUXEDO Computers GmbH <tux@tuxedocomputers.com>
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

#include <stdint.h>
#include <unistd.h>
#include <fcntl.h>
#include <sys/ioctl.h>
#include <string>
#include <vector>
#include <map>
#include <cmath>
#include "tuxedo_io_ioctl.h"

#include "device_interface.hh"
#include "nb01_device.hh"
#include "nb02_device.hh"
#include "asricore_device.hh"

#define TUXEDO_IO_DEVICE_FILE "/dev/tuxedo_io"

class TuxedoIOAPI : public DeviceInterface {
public:
    IO io = IO(TUXEDO_IO_DEVICE_FILE);

    TuxedoIOAPI() : DeviceInterface(io) {
        devices.push_back(new NB01Device(io));
        devices.push_back(new NB02Device(io));
        devices.push_back(new AsriCoreDevice(io));

        for (std::size_t i = 0; i < devices.size(); ++i) {
            bool status, identified;
            status = devices[i]->Identify(identified);
            if (status && identified) {
                activeInterface = devices[i];
                break;
            }
        }
    }

    ~TuxedoIOAPI() {
        for (std::size_t i = 0; i < devices.size(); ++i) {
            delete devices[i];
        }
    }

    bool InterfaceAvailable() {
        return activeInterface != nullptr;
    }

    bool GetModuleVersion(std::string &version) {
        return io.IoctlCall(R_MOD_VERSION, version, 20);
    }

    bool GetModuleAPIMinVersion(std::string &version) {
        version = MOD_API_MIN_VERSION;
        return true;
    }

    virtual bool Identify(bool &identified) {
        if (activeInterface) {
            return activeInterface->Identify(identified);
        } else {
            return false;
        }
    }

    virtual bool DeviceInterfaceIdStr(std::string &interfaceIdStr) {
        if (activeInterface) {
            return activeInterface->DeviceInterfaceIdStr(interfaceIdStr);
        } else {
            return false;
        }
    }

    virtual bool DeviceModelIdStr(std::string &modelIdStr) {
        if (activeInterface) {
            return activeInterface->DeviceModelIdStr(modelIdStr);
        } else {
            return false;
        }
    }

    virtual bool SetEnableModeSet(bool enabled) {
        if (activeInterface) {
            return activeInterface->SetEnableModeSet(enabled);
        } else {
            return false;
        }
    }

    virtual bool GetFansMinSpeed(int &minSpeed) {
        if (activeInterface) {
            return activeInterface->GetFansMinSpeed(minSpeed);
        } else {
            return false;
        }
    }

    virtual bool GetFansOffAvailable(bool &offAvailable) {
        if (activeInterface) {
            return activeInterface->GetFansOffAvailable(offAvailable);
        } else {
            return false;
        }
    }

    virtual bool GetNumberFans(int &nrFans) {
        if (activeInterface) {
            return activeInterface->GetNumberFans(nrFans);
        } else {
            return false;
        }
    }
    virtual bool SetFansAuto() {
        if (activeInterface) {
            return activeInterface->SetFansAuto();
        } else {
            return false;
        }
    }

    virtual bool SetFanSpeedPercent(const int fanNr, const int fanSpeedPercent) {
        if (activeInterface) {
            return activeInterface->SetFanSpeedPercent(fanNr, fanSpeedPercent);
        } else {
            return false;
        }
    }

    virtual bool GetFanSpeedPercent(const int fanNr, int &fanSpeedPercent) {
        if (activeInterface) {
            return activeInterface->GetFanSpeedPercent(fanNr, fanSpeedPercent);
        } else {
            return false;
        }
    }

    virtual bool GetFanSpeedRPM(const int fanNr, int &fanSpeedRPM) {
        if (activeInterface) {
            return activeInterface->GetFanSpeedRPM(fanNr, fanSpeedRPM);
        } else {
            return false;
        }
    }

    virtual bool GetFanTemperature(const int fanNr, int &temperatureCelcius) {
        if (activeInterface) {
            return activeInterface->GetFanTemperature(fanNr, temperatureCelcius);
        } else {
            return false;
        }
    }
    virtual bool SetWebcam(const bool status) {
        if (activeInterface) {
            return activeInterface->SetWebcam(status);
        } else {
            return false;
        }
    }
    virtual bool GetWebcam(bool &status) {
        if (activeInterface) {
            return activeInterface->GetWebcam(status);
        } else {
            return false;
        }
    }

    virtual bool GetAvailableODMPerformanceProfiles(std::vector<std::string> &profiles) {
        if (activeInterface) {
            return activeInterface->GetAvailableODMPerformanceProfiles(profiles);
        } else {
            return false;
        }
    }

    virtual bool SetODMPerformanceProfile(std::string performanceProfile) {
        if (activeInterface) {
            return activeInterface->SetODMPerformanceProfile(performanceProfile);
        } else {
            return false;
        }
    }

    virtual bool GetDefaultODMPerformanceProfile(std::string &profileName) {
        if (activeInterface) {
            return activeInterface->GetDefaultODMPerformanceProfile(profileName);
        } else {
            return false;
        }
    }

    virtual bool GetNumberTDPs(int &nrTDPs) {
        if (activeInterface) {
            return activeInterface->GetNumberTDPs(nrTDPs);
        } else {
            return false;
        }
    }

    virtual bool GetTDPDescriptors(std::vector<std::string> &tdpDescriptors) {
        if (activeInterface) {
            return activeInterface->GetTDPDescriptors(tdpDescriptors);
        } else {
            return false;
        }
    }

    virtual bool GetTDPMin(const int tdpIndex, int &minValue) {
        if (activeInterface) {
            return activeInterface->GetTDPMin(tdpIndex, minValue);
        } else {
            return false;
        }
    }

    virtual bool GetTDPMax(const int tdpIndex, int &maxValue) {
        if (activeInterface) {
            return activeInterface->GetTDPMax(tdpIndex, maxValue);
        } else {
            return false;
        }
    }

    virtual bool SetTDP(const int tdpIndex, int tdpValue) {
        if (activeInterface) {
            return activeInterface->SetTDP(tdpIndex, tdpValue);
        } else {
            return false;
        }
    }

    virtual bool GetTDP(const int tdpIndex, int &tdpValue) {
        if (activeInterface) {
            return activeInterface->GetTDP(tdpIndex, tdpValue);
        } else {
            return false;
        }
    }

private:
    std::vector<DeviceInterface *> devices;
    DeviceInterface *activeInterface { nullptr };
};
