import { useState } from 'react';
import {
    Field,
    FieldLabel
} from '@/components/ui/field';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Card,
  CardContent
} from "@/components/ui/card";
import labels from '@/constants/labels';
import { Button } from '@/components/ui/button';
import DeleteIcon from '@mui/icons-material/Delete';
import { apiPatch } from '@/lib/api';
import type { ProfileData } from '@/types/types';
import { useAppContext } from '@/context/AppContext';
import { useNavigate } from 'react-router-dom';

function CompleteProfile() {
    const [roles, setRoles] = useState<Set<string>>(new Set());
    const [error, setError] = useState<string | null>(null);
    const roleOptions = ["undergrad_student", "grad_student"];
    // "alum", "shop_mentor", "shop_manager", "staff"
    const { setProfile } = useAppContext();
    const navigate = useNavigate();

    return (
        <div className="flex flex-col justify-center items-center min-h-screen py-8 bg-navy-blue">
            <div className="p-6 md:p-12 bg-main-bg rounded-3xl w-[90vw] md:w-[40vw]">
                <h1 className="text-2xl font-semibold">Complete Your Profile</h1>
                <p className="mt-2 text-neutral-600">Tell us a bit about yourself to personalize your training paths. This only takes a few seconds.</p>
                <Field className="max-w-96 w-full mt-8">
                    <FieldLabel>Roles</FieldLabel>
                    <Card>
                        <CardContent>
                            {
                                Array.from(roles).map(
                                    (r) =>
                                    <Card key={r}>
                                        <CardContent>
                                            <p>{labels[r as keyof typeof labels]}</p>
                                            <Button variant="ghost" onClick={
                                                () => {
                                                    setRoles((oldR) => {
                                                        const newRoles = new Set(oldR);
                                                        newRoles.delete(r);
                                                        return newRoles;
                                                    });
                                                }
                                            }>
                                                <DeleteIcon />
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )
                            }
                        </CardContent>
                    </Card>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button>Add Role</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {
                                roleOptions.map(
                                    (r) =>
                                    <DropdownMenuItem key={r} onClick={
                                        () => {
                                            if (!roles.has(r)) {
                                                setRoles((oldR) => new Set(oldR).add(r));
                                            }
                                        }
                                    }>
                                        {labels[r as keyof typeof labels]}
                                    </DropdownMenuItem>
                                )
                            }
                        </DropdownMenuContent>
                    </DropdownMenu>
                </Field>
                <Button className="w-full mt-16"
                    onClick={
                        async () => {
                            if (roles.size === 0) {
                                setError("Please add at least one role.");
                                return;
                            }

                            setError(null);

                            try {

                                const response = await apiPatch<ProfileData>(`/me/`, {
                                        roles: Array.from(roles),
                                        profile_completed: true
                                    }
                                );
                                
                                setProfile!(response);
                                navigate('/');
                            }
                            catch (e) {
                                console.error((e as Error).message);
                                setError("Couldn't save your profile. Please try again.");
                            }
                        }
                    }
                >
                    Submit
                </Button>
                {error && <p role="alert" className="mt-3 text-center text-red-700">{error}</p>}
            </div>
        </div>
    );
}

export default CompleteProfile;