"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import type { ProfileData } from "@/lib/dashboard-types";
import {
  ApiErrorState,
  DashboardPageHeader,
  PanelSkeleton,
} from "@/components/dashboard/DashboardStates";
import ProfileForm from "@/components/dashboard/ProfileForm";

const ProfilePage = ({
  eyebrow = "Profile",
  title = "My Profile",
  description = "View and update your personal information.",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
}) => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProfile(await apiRequest<ProfileData>("/dashboard/profile"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your profile.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  return (
    <div className="space-y-6">
      <DashboardPageHeader eyebrow={eyebrow} title={title} description={description} />

      {error ? (
        <ApiErrorState message={error} onRetry={() => void loadProfile()} />
      ) : loading || !profile ? (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <PanelSkeleton className="h-72" />
          <PanelSkeleton className="h-112" />
        </div>
      ) : (
        <ProfileForm
          user={{
            id: profile.id,
            name: profile.name,
            email: profile.email,
            image: profile.image,
            role: profile.rawRole || profile.role,
          }}
        />
      )}
    </div>
  );
};

export default ProfilePage;
