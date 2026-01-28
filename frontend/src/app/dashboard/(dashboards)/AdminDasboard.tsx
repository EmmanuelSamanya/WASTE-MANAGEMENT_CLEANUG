"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Shield,
  UserPlus,
  Users,
  Settings,
  Edit,
  Check,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { User } from "../../../../context/auth-context";
import {
  editSetting,
  fetchSettings,
  fetchUsers,
  updateUserRole,
} from "@/lib/actions";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Role, Setting } from "@/lib/types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const roles: Role[] = ["DRIVER", "RESIDENT", "STAFF"];

export default function AdminDashboard({role}: {role: Role}) {
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { users } = await fetchUsers();
      setUsers(users ?? []);
    };

    const getSettings = async () => {
      const { settings } = await fetchSettings();
      if (settings) {
        setSettings(settings);
      }
    };
    fetch();
    getSettings();
  }, []);

  if(role !== "ADMIN"){
    return null
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              <Shield className="mr-3 h-8 w-8 text-primary" />
              Super Admin Panel
            </h1>
            <p className="text-muted-foreground">
              Manage users and application-wide settings.
            </p>
          </div>
          <div className="flex gap-5">
            <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2" />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="mr-2" />
              Staff Dashboard
            </Link>
          </Button>
          </div>
        </header>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2" />
                User Management
              </CardTitle>
              <CardDescription>
                Promote residents to admins or demote them.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader className="sticky top-0">
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user, key) => (
                    <UserRow user={user} key={key} />
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2" />
                Permission Settings
              </CardTitle>
              <CardDescription>
                Control what different user roles can do across the app.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-2">
              {settings.map((setting, index) => (
                <SettingItem setting={setting} key={index} />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

const UserRow = ({ user }: { user: User }) => {
  const [u, setU] = useState(user);
  const toggleUserRole = async (choise: Role) => {
    if (!u.profile?.id) {
      console.log("The selected user did not have a profile id.");
      return;
    }

    const { role: newRole } = await updateUserRole(u.profile.id, choise);

    setU({ ...u, profile: { ...u.profile, role: newRole } });
  };

  if (!u.profile?.role || u.profile.role === "ADMIN") {
    return null;
  }
  return (
    <TableRow key={u.user_id}>
      <TableCell>
        <Dialog>
          <DialogTrigger>
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>{u.username.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="text-left">
                <p className="font-medium">{u.username}</p>
                <p className="text-sm text-muted-foreground">{u.email}</p>
              </div>
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-sm p-0">
            <DialogTitle className="border-b px-5 py-2">
              <p className="font-medium">{u.username}</p>
            </DialogTitle>
            <div className="space-y-3 text-gray-500 text-sm px-5 pb-5">
              <div className="flex items-center">
                <label htmlFor="full_name" className="text-gray-400 w-24">
                  Full name:
                </label>
                <p id="full_name">{u.profile.full_name}</p>
              </div>
              <div className="flex items-center">
                <label htmlFor="email" className="text-gray-400 w-24">
                  Email:
                </label>
                <p id="email">{u.email}</p>
              </div>
              <div className="flex items-center">
                <label htmlFor="role" className="text-gray-400 w-24">
                  User role:
                </label>
                <p id="role">{u.profile.role}</p>
              </div>
              <div className="flex items-center">
                <label htmlFor="role" className="text-gray-400 w-24">
                  Contact:
                </label>
                <p id="role">{u.profile.phone}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </TableCell>
      <TableCell>{u.profile?.role}</TableCell>
      <TableCell className="text-right">
        <Popover>
          <PopoverTrigger className="bg-gray-500 text-white px-5 py-2 rounded-sm">
            Change
          </PopoverTrigger>
          <PopoverContent className="flex flex-col gap-2 w-40">
            {roles.map((r, i) => (
              <Dialog key={i}>
                <DialogTrigger asChild>
                  <Button
                    variant={r === user.profile?.role ? "default" : "secondary"}
                    disabled={r === user.profile?.role}
                    size="sm"
                    className="justify-between"
                  >
                    {r}
                    {r === user.profile?.role && <Check />}
                  </Button>
                </DialogTrigger>
                <DialogContent className="w-full max-w-sm" aria-describedby="">
                  <DialogTitle>{u.username}</DialogTitle>
                  <div className="p-5 text-center text-gray-500">
                    <p>
                      Are you sure you want to set{" "}
                      <span className="font-bold">{u.username}</span> as a{" "}
                      <span className="font-bold">{r}</span> user?
                    </p>
                  </div>
                  <div className="justify-between flex w-full">
                    <DialogClose asChild>
                      <Button
                        className="w-full max-w-32 px-3 py-1 font-bold"
                        variant={"destructive"}
                      >
                        No
                      </Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button
                        onClick={() => toggleUserRole(r)}
                        className="w-full max-w-32 px-3 py-1 font-bold bg-green-500 text-white"
                      >
                        Yes
                      </Button>
                    </DialogClose>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </PopoverContent>
        </Popover>
      </TableCell>
    </TableRow>
  );
};

const SettingItem = ({ setting }: { setting: Setting }) => {
  const [s, setS] = useState(setting);
  const handleSettingChange = async () => {
    const { setting: update } = await editSetting(s);
    if (update) {
      setS(update);
    }
  };
  return (
    <div className="flex items-center justify-between p-4 rounded-lg border">
      <div>
        <Label htmlFor={`${s.id}`} className="font-semibold flex items-center">
          <Edit className="mr-2 h-4 w-4" />
          {s.key}
        </Label>
        <p className="text-sm text-muted-foreground">{s.description}</p>
      </div>
      <Switch
        id={`${s.id}`}
        checked={s.value}
        onCheckedChange={handleSettingChange}
      />
    </div>
  );
};
