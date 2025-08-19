"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Clock, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Day names for display
const DAYS = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
  { value: "SATURDAY", label: "Saturday" },
  { value: "SUNDAY", label: "Sunday" },
];

export const SettingsForm = () => {
  const [workingHours, setWorkingHours] = useState(
    DAYS.map((day) => ({
      dayOfWeek: day.value,
      openTime: "09:00",
      closeTime: "18:00",
      isOpen: day.value !== "SUNDAY",
    }))
  );

  const [fetchingSettings, setFetchingSettings] = useState(false);
  const [savingHours, setSavingHours] = useState(false);

  // Admin management states
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  // Fetch working hours from backend
  const fetchDealershipSettings = async () => {
    setFetchingSettings(true);
    try {
      const response = await fetch("/api/admin/settings/work-hour");
      const data = await response.json();

      if (response.ok) {
        const mappedHours = DAYS.map((day) => {
          const hourData = data.workingHours?.find(
            (h) => h.dayOfWeek === day.value
          );
          return hourData
            ? {
                dayOfWeek: hourData.dayOfWeek,
                openTime: hourData.openTime,
                closeTime: hourData.closeTime,
                isOpen: hourData.isOpen,
              }
            : {
                dayOfWeek: day.value,
                openTime: "09:00",
                closeTime: "18:00",
                isOpen: day.value !== "SUNDAY",
              };
        });
        setWorkingHours(mappedHours);
      } else {
        toast.error(data.error || "Failed to fetch working hours");
      }
    } catch (error) {
      toast.error("Server error while fetching working hours");
    } finally {
      setFetchingSettings(false);
    }
  };

  const handleSaveHours = async () => {
    setSavingHours(true);
    try {
      const response = await fetch("/api/admin/settings/work-hour", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(workingHours),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success("Working hours saved successfully");
        fetchDealershipSettings();
      } else {
        throw new Error(result.error || "Failed to save hours");
      }
    } catch (error) {
      toast.error("Failed to save working hours");
    } finally {
      setSavingHours(false);
    }
  };

  const handleWorkingHourChange = (index, field, value) => {
    const updatedHours = [...workingHours];
    updatedHours[index] = {
      ...updatedHours[index],
      [field]: value,
    };
    setWorkingHours(updatedHours);
  };

  // Fetch users
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch("/api/admin/settings/manage-user");
      const data = await response.json();
      if (response.ok) {
        setUsers(data.users);
      } else {
        toast.error(data.error || "Failed to fetch users");
      }
    } catch (error) {
      toast.error("Error loading users");
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUserId(userId);
    try {
      const response = await fetch("/api/admin/settings/manage-user", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: userId, role: newRole }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success("User role updated");
        fetchUsers();
      } else {
        toast.error(result.error || "Failed to update role");
      }
    } catch (error) {
      toast.error("Server error while updating role");
    } finally {
      setUpdatingUserId(null);
    }
  };

  useEffect(() => {
    fetchDealershipSettings();
    fetchUsers();
  }, []);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="hours">
        <TabsList>
          <TabsTrigger value="hours">
            <Clock className="h-4 w-4 mr-2" />
            Working Hours
          </TabsTrigger>
          <TabsTrigger value="admins">
            <Shield className="h-4 w-4 mr-2" />
            Admin Users
          </TabsTrigger>
        </TabsList>

        {/* Working Hours Tab */}
        <TabsContent value="hours" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Hours</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {workingHours.map((hour, index) => (
                <div
                  key={hour.dayOfWeek}
                  className="flex items-center justify-between gap-4"
                >
                  <Label className="w-24">
                    {DAYS.find((d) => d.value === hour.dayOfWeek)?.label}
                  </Label>
                  <Checkbox
                    checked={hour.isOpen}
                    onCheckedChange={(val) =>
                      handleWorkingHourChange(index, "isOpen", val)
                    }
                  />
                  <input
                    type="time"
                    value={hour.openTime}
                    onChange={(e) =>
                      handleWorkingHourChange(index, "openTime", e.target.value)
                    }
                    disabled={!hour.isOpen}
                    className="border rounded px-2 py-1"
                  />
                  <input
                    type="time"
                    value={hour.closeTime}
                    onChange={(e) =>
                      handleWorkingHourChange(index, "closeTime", e.target.value)
                    }
                    disabled={!hour.isOpen}
                    className="border rounded px-2 py-1"
                  />
                </div>
              ))}

              <Button
                onClick={handleSaveHours}
                disabled={savingHours}
                className="mt-4"
              >
                {savingHours ? "Saving..." : "Save Working Hours"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Admin Users Tab */}
        <TabsContent value="admins" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Admin User Management</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {loadingUsers ? (
                <p>Loading users...</p>
              ) : users.length === 0 ? (
                <p>No users found.</p>
              ) : (
                <table className="min-w-full table-auto border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 border">Name</th>
                      <th className="px-4 py-2 border">Email</th>
                      <th className="px-4 py-2 border">Current Role</th>
                      <th className="px-4 py-2 border">Change Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="text-center">
                        <td className="px-4 py-2 border">{user.name || "—"}</td>
                        <td className="px-4 py-2 border">{user.email}</td>
                        <td className="px-4 py-2 border capitalize">{user.role}</td>
                        <td className="px-4 py-2 border">
                          <select
                            value={user.role}
                            disabled={updatingUserId === user.id}
                            onChange={(e) =>
                              handleRoleChange(user.id, e.target.value)
                            }
                            className="border rounded px-2 py-1"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                            <option value="moderator">Moderator</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
