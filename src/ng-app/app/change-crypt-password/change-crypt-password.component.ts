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

import { Component, type OnInit } from '@angular/core';
import {
    type AbstractControl,
    FormControl,
    FormGroup,
    type ValidationErrors,
    type ValidatorFn,
    Validators,
} from '@angular/forms';
import type { IDrive } from '../../../common/models/IDrive';
import { FormErrorStateMatcher } from '../../common/formErrorStateMatcher';
import type { ConfirmDialogData } from '../dialog-confirm/dialog-confirm.component';
// biome-ignore lint: injection token
import { UtilsService } from '../utils.service';

@Component({
    selector: 'app-change-crypt-password',
    templateUrl: './change-crypt-password.component.html',
    styleUrls: ['./change-crypt-password.component.scss'],
    standalone: false,
})
export class ChangeCryptPasswordComponent implements OnInit {
    public matcher: FormErrorStateMatcher = new FormErrorStateMatcher();
    private buttonType: string = 'password';
    public showPasswordButtonText: string = '';
    public successTextCryptsetup: string = '';
    public errorTextCryptsetup: string = '';
    public cryptDrive: string = '';
    public cryptDrives: string[] = [];
    public minLength: number = 1;
    public maxLength: number = 512;
    public passwordFormGroup: FormGroup = new FormGroup(
        {
            cryptDrive: new FormControl('', []),
            cryptPassword: new FormControl('', [
                Validators.required,
                Validators.minLength(this.minLength),
                Validators.maxLength(this.maxLength),
            ]),
            newPassword: new FormControl('', [
                Validators.required,
                Validators.minLength(this.minLength),
                Validators.maxLength(this.maxLength),
            ]),
            confirmPassword: new FormControl('', [
                Validators.required,
                Validators.minLength(this.minLength),
                Validators.maxLength(this.maxLength),
            ]),
        },
        { validators: [this.confirmValidation()] },
    );

    constructor(private utils: UtilsService) {}

    public async ngOnInit(): Promise<void> {
        this.cryptDrives = (await window.ipc.getCryptDrives()).map((drive: IDrive): string => drive.devPath);

        if (this.cryptDrives?.length !== 0) {
            this.passwordFormGroup.patchValue({ cryptDrive: this.cryptDrives[0] });
        }

        this.buttonType = 'password';
        this.showPasswordButtonText = $localize`:@@cryptButtonShowPassword:Show Passwords`;
    }

    public showPassword(): void {
        if (this.buttonType === 'password') {
            this.buttonType = 'text';
            this.showPasswordButtonText = $localize`:@@cryptButtonHidePassword:Hide Passwords`;
        } else {
            this.buttonType = 'password';
            this.showPasswordButtonText = $localize`:@@cryptButtonShowPassword:Show Passwords`;
        }
    }

    public async changePassword(): Promise<void> {
        this.utils.pageDisabled = true;

        this.changeCryptPassword().then((execStatus: boolean): void => {
            if (execStatus) {
                this.passwordFormGroup.setValue({
                    cryptDrive: '',
                    cryptPassword: '',
                    newPassword: '',
                    confirmPassword: '',
                });

                // clearing error status, otherwise input fields are marked as errors after success
                this.passwordFormGroup.get('cryptDrive')?.setErrors(null);
                this.passwordFormGroup.get('cryptPassword')?.setErrors(null);
                this.passwordFormGroup.get('newPassword')?.setErrors(null);
                this.passwordFormGroup.get('confirmPassword')?.setErrors(null);

                if (this.cryptDrives?.length !== 0) {
                    this.passwordFormGroup.patchValue({ cryptDrive: this.cryptDrives[0] });
                }
            }

            this.utils.pageDisabled = false;
        });
    }

    private async changeCryptPassword(): Promise<boolean> {
        const oldPassword: string = this.passwordFormGroup.get('cryptPassword')?.value;
        const newPassword: string = this.passwordFormGroup.get('newPassword')?.value;
        const confirmPassword: string = this.passwordFormGroup.get('confirmPassword')?.value;
        const cryptDrive: string = this.passwordFormGroup.get('cryptDrive')?.value;

        if (oldPassword === '' || newPassword === '' || newPassword !== confirmPassword || cryptDrive === '') {
            return false;
        }

        try {
            const status = await window.ipc.changeCryptPassword(oldPassword, newPassword, confirmPassword, cryptDrive);

            if (status === 0) {
                await this.successDialog();

                return true;
            }

            await this.errorDialog();

            return false;
        } catch (err: unknown) {
            await this.errorDialog();
            console.error(`change-crypt-password: changeCryptPassword failed => ${err}`);

            return false;
        }
    }

    private confirmValidation(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const newPassword: string = control.get('newPassword')?.value;
            const confirmPassword: string = control.get('confirmPassword')?.value;

            // matches character in the range between ! (index 33) and ~ (index 126)
            const isASCII = (str: string): boolean => {
                return /^[\x21-\x7E]*$/.test(str);
            };

            const isNewPasswordASCII: boolean = isASCII(newPassword);
            const isConfirmPasswordASCII: boolean = isASCII(newPassword);

            if (isNewPasswordASCII !== true || isConfirmPasswordASCII !== true) {
                return { notASCII: true };
            }

            if (newPassword !== confirmPassword) {
                return { notSame: true };
            }

            return null;
        };
    }

    private async successDialog() {
        const config: ConfirmDialogData = {
            title: $localize`:@@cryptDialogSuccessTitle:The changes have been applied`,
            description: $localize`:@@cryptDialogSuccessDescription:Crypt password changed successfully.`,
            buttonConfirmLabel: $localize`:@@dialogContinue:Continue`,
        };
        await this.utils.confirmDialog(config).then();
    }

    private async errorDialog() {
        const config: ConfirmDialogData = {
            title: $localize`:@@cryptDialogErrorTitle:An Error occured!`,
            description: $localize`:@@cryptDialogErrorDescription:Crypt password could not be changed.`,
            buttonConfirmLabel: $localize`:@@dialogContinue:Continue`,
        };
        await this.utils.confirmDialog(config).then();
    }
}
