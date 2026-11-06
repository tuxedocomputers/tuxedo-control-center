/*!
 * Copyright (c) 2019-2026 TUXEDO Computers GmbH <tux@tuxedocomputers.com>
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

import { spawn } from 'child_process';
import type { IpcMainInvokeEvent } from 'electron';
import { ipcMain } from 'electron';
import { DriveController } from '../../common/classes/DriveController';
import type { IDrive } from '../../common/models/IDrive';

async function changeCryptPassword(
    oldPassword: string,
    newPassword: string,
    confirmPassword: string,
    device: string,
): Promise<number> {
    // "/usr/sbin/" required for debian, because "which" returns nothing
    // arch has cryptsetup in "/usr/bin/", but "/usr/sbin/" is a symlink for "/usr/bin/"
    const proc = spawn(`pkexec /usr/sbin/cryptsetup -q luksChangeKey --force-password ${device}`, {
        stdio: ['pipe'],
        shell: true,
    });

    // \n is required, but this will not be added into the password
    proc?.stdin.write(`${oldPassword}\n`);
    proc?.stdin.write(`${newPassword}\n`);
    proc?.stdin.write(`${confirmPassword}\n`);

    return new Promise((resolve: (value: number | PromiseLike<number>) => void, reject: (reason?: any) => void) => {
        proc?.on('close', (code: number) => {
            if (code === 0) {
                resolve(code);
            } else {
                reject(code);
            }
        });

        proc?.on('error', (err: unknown) => {
            console.log(`cryptAPI: changeCryptPassword failed => ${err}`);
            reject(err);
        });
    });
}

async function getCryptDrives(): Promise<IDrive[]> {
    const cryptDrives: IDrive[] = await DriveController.getDrives();
    return cryptDrives.filter((drive: IDrive): boolean => drive.crypt);
}

ipcMain.handle(
    'change-crypt-password',
    async (
        _event: IpcMainInvokeEvent,
        oldPassword: string,
        newPassword: string,
        confirmPassword: string,
        drive: string,
    ): Promise<number> => {
        return changeCryptPassword(oldPassword, newPassword, confirmPassword, drive);
    },
);

ipcMain.handle('get-crypt-drives', async (_event: IpcMainInvokeEvent): Promise<IDrive[]> => {
    return getCryptDrives();
});

ipcMain.handle('drive-controller-get-drives', (_event: IpcMainInvokeEvent): Promise<IDrive[]> => {
    try {
        return DriveController.getDrives();
    } catch (err: unknown) {
        console.error(`cryptAPI: drive-controller-get-drives failed => ${err}`);
        throw err;
    }
});
