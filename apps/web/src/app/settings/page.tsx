"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-2xl">
        <h1 className="text-3xl font-bold">Settings</h1>

        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Workspace Name</label>
              <input className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="My Workspace" />
            </div>
            <Button>Save Changes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Billing</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Current plan: Free</p>
            <Button className="mt-4" variant="outline">Upgrade to Pro</Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
