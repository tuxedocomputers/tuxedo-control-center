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

class IO {
public:
    IO(const char *file) {
        OpenDevice(file);
    }

    ~IO() {
        CloseDevice();
    }

    bool IOAvailable() {
        return _fileHandle >= 0;
    }

    bool IoctlCall(unsigned long request) {
        if (!IOAvailable()) return false;
        int result = ioctl(_fileHandle, request);
        return result >= 0;
    }

    bool IoctlCall(unsigned long request, int &argument) {
        if (!IOAvailable()) return false;
        int result = ioctl(_fileHandle, request, &argument);
        return result >= 0;
    }

    bool IoctlCall(unsigned long request, std::string &argument, size_t buffer_length) {
        if (!IOAvailable()) return false;
        char *buffer = new char[buffer_length];
        int result = ioctl(_fileHandle, request, buffer);
        argument.clear();
        argument.append(buffer);
        delete[] buffer;
        return result >= 0;
    }

private:
    int _fileHandle = -1;

    void OpenDevice(const char *file) {
        _fileHandle = open(file, O_RDWR);
    }

    void CloseDevice() {
        close(_fileHandle);
    }
};

class DeviceInterface {
public:
    DeviceInterface(IO &io) { this->io = &io; }
    virtual ~DeviceInterface() { }

    virtual bool Identify(bool &identified) = 0;
    virtual bool DeviceInterfaceIdStr(std::string &interfaceIdStr) = 0;
    virtual bool DeviceModelIdStr(std::string &modelIdStr) = 0;
    virtual bool SetEnableModeSet(bool enabled) = 0;
    virtual bool GetNumberFans(int &nrFans) = 0;
    virtual bool SetFansAuto() = 0;
    virtual bool SetFanSpeedPercent(const int fanNr, const int fanSpeedPercent) = 0;
    virtual bool GetFanSpeedPercent(const int fanNr, int &fanSpeedPercent) = 0;
    virtual bool GetFanSpeedRPM(const int fanNr, int &fanSpeedRPM) = 0;
    virtual bool GetFanTemperature(const int fanNr, int &temperatureCelcius) = 0;
    virtual bool GetFansMinSpeed(int &minSpeed) = 0;
    virtual bool GetFansOffAvailable(bool &offAvailable) = 0;
    virtual bool SetWebcam(const bool status) = 0;
    virtual bool GetWebcam(bool &status) = 0;
    virtual bool GetAvailableODMPerformanceProfiles(std::vector<std::string> &profiles) = 0;
    virtual bool SetODMPerformanceProfile(std::string performanceProfile) = 0;
    virtual bool GetDefaultODMPerformanceProfile(std::string &profileName) = 0;
    virtual bool GetNumberTDPs(int &nrTDPs) = 0;
    virtual bool GetTDPDescriptors(std::vector<std::string> &tdpDescriptors) = 0;
    virtual bool GetTDPMin(const int tdpInde, int &minValue) = 0;
    virtual bool GetTDPMax(const int tdpIndex, int &maxValue) = 0;
    virtual bool SetTDP(const int tdpIndex, const int tdpValue) = 0;
    virtual bool GetTDP(const int tdpIndex, int &tdpValue) = 0;

protected:
    IO *io;
};
