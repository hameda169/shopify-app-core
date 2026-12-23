import { BlockStack, Button, Card, InlineStack, Text, TextField, Toast } from '@shopify/polaris';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { SaveBar } from './SaveBar';
import { useEmbedStatusQuery } from '../hooks/useEmbedStatus';
import { useUpdateUserSettingsMutation, useUserSettingsQuery } from '../hooks/useUserSettings';

import type { UserSettings } from '../api/userSettings';

interface ThemeEmbedStatus {
  enabled: boolean;
  editorUrl: string;
}

function SettingsCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <BlockStack gap="200">
        <BlockStack gap="050">
          <Text as="h3" variant="headingSm">
            {title}
          </Text>
          <Text as="p" variant="bodySm" tone="subdued">
            {description}
          </Text>
        </BlockStack>
        <div>{children}</div>
      </BlockStack>
    </Card>
  );
}

export interface SettingsPageProps {
  /** Route of the app's configuration page. Without it the card is hidden. */
  configurationPath?: string;
  /** Route of the app's help page. Without it the card is hidden. */
  helpPath?: string;
}

/** Account settings, theme app embed status and links to the app's own pages. */
export function SettingsPage({ configurationPath, helpPath }: SettingsPageProps) {
  const defaultUserSettings: UserSettings = {
    shopUrl: 'my-awesome-store.myshopify.com',
    emailAddress: 'support@my-awesome-store.com',
    emailUpdates: true,
    weeklyReports: false,
  };
  const [settings, setSettings] = useState<UserSettings>(defaultUserSettings);
  const [editingSettings, setEditingSettings] = useState<UserSettings>(defaultUserSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [embedStatus, setEmbedStatus] = useState<ThemeEmbedStatus | null>(null);
  const [embedChecking, setEmbedChecking] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);

  const isChanged = useMemo(() => JSON.stringify(settings) !== JSON.stringify(editingSettings), [settings, editingSettings]);

  const navigate = useNavigate();
  const { data: fetchedUserSettings } = useUserSettingsQuery();
  const updateUserSettingsMutation = useUpdateUserSettingsMutation();

  useEffect(() => {
    if (fetchedUserSettings) {
      setSettings(fetchedUserSettings);
      setEditingSettings(fetchedUserSettings);
    }
  }, [fetchedUserSettings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const saved = await updateUserSettingsMutation.mutateAsync(editingSettings);
      setSettings(saved);
      setEditingSettings(saved);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch {}
    setIsSaving(false);
  };

  const { data: embedData, isLoading: isEmbedLoading, error: embedErrorObj, refetch: refetchEmbed } = useEmbedStatusQuery();
  const checkEmbed = useCallback(async () => {
    setEmbedChecking(true);
    setEmbedError(null);
    try {
      await refetchEmbed();
    } finally {
      setEmbedChecking(false);
    }
  }, [refetchEmbed]);

  useEffect(() => {
    setEmbedStatus(embedData ? { enabled: embedData.isEnabled, editorUrl: embedData.editorUrl } : null);
  }, [embedData]);

  useEffect(() => {
    if (embedErrorObj) setEmbedError('Unable to check theme app embed status.');
  }, [embedErrorObj]);

  return (
    <BlockStack gap="600">
      <SaveBar
        visible={isChanged}
        loading={isSaving}
        onSave={() => {
          void handleSave();
        }}
        onDiscard={() => {
          setEditingSettings(settings);
        }}
      />
      {showSuccess && (
        <Toast
          duration={3000}
          onDismiss={() => {
            setShowSuccess(false);
          }}
          content="Your settings have been saved."
        />
      )}
      <BlockStack gap="100">
        <Text as="h1" variant="headingLg">
          Settings
        </Text>
        <Text as="p" variant="bodyMd" tone="subdued">
          Manage your app and account settings.
        </Text>
      </BlockStack>

      <SettingsCard title="Account Information" description="Update your store details.">
        <BlockStack gap="300">
          <TextField label="Shop URL" value={editingSettings.shopUrl} autoComplete="off" disabled />
          {/* TODO: NEW-FEATURE add notifications and related settings in the future */}
          {/* <TextField
            label="Email Address"
            value={editingSettings.emailAddress}
            onChange={(v) => {
              handleChange('emailAddress', v);
            }}
            autoComplete="off"
          /> */}
        </BlockStack>
      </SettingsCard>

      {/* TODO: NEW-FEATURE add current plan settings in the future */}
      {/* <SettingsCard title="Current Plan" description="Manage your subscription and billing details.">
        <InlineStack align="space-between" blockAlign="center">
          <Text as="span">You are currently on the Growth Plan.</Text>
          <Button
            onClick={() => {
              void navigate('/pricing');
            }}
          >
            Manage Plan
          </Button>
        </InlineStack>
      </SettingsCard> */}

      {configurationPath != null && (
        <SettingsCard title="App Configuration" description="Access the main configuration settings for the app.">
          <InlineStack align="end">
            <Button
              onClick={() => {
                void navigate(configurationPath);
              }}
            >
              Go to Configuration
            </Button>
          </InlineStack>
        </SettingsCard>
      )}

      <SettingsCard title="Theme app embed" description="Enable the app embed in your theme to load the SDK.">
        <BlockStack gap="300">
          <InlineStack align="space-between" blockAlign="center">
            <Text as="span">
              Status: {embedChecking || isEmbedLoading ? 'Checking…' : embedError ? 'Error' : embedStatus?.enabled ? 'Enabled' : 'Disabled'}
            </Text>
            <InlineStack gap="200">
              <Button
                loading={embedChecking}
                onClick={() => {
                  void checkEmbed();
                }}
              >
                Re-check
              </Button>
              {embedStatus?.editorUrl ? (
                <Button url={embedStatus.editorUrl} external target="_blank">
                  Open Theme Editor
                </Button>
              ) : null}
            </InlineStack>
          </InlineStack>
          {embedError ? (
            <Text as="p" tone="subdued">
              {embedError}
            </Text>
          ) : null}
        </BlockStack>
      </SettingsCard>

      {/* TODO: NEW-FEATURE add notifications and related settings in the future */}
      {/* <SettingsCard title="Notifications" description="Manage how you receive notifications from us.">
        <BlockStack gap="300">
          <InlineStack align="space-between" blockAlign="center">
            <Text as="span">Product updates and offers</Text>
            <Checkbox
              label=""
              checked={editingSettings.emailUpdates}
              onChange={(c: boolean) => {
                handleChange('emailUpdates', c);
              }}
            />
          </InlineStack>
          <InlineStack align="space-between" blockAlign="center">
            <Text as="span">Weekly performance reports</Text>
            <Checkbox
              label=""
              checked={editingSettings.weeklyReports}
              onChange={(c: boolean) => {
                handleChange('weeklyReports', c);
              }}
            />
          </InlineStack>
        </BlockStack>
      </SettingsCard> */}

      {helpPath != null && (
        <SettingsCard title="Support" description="Get help and support from our team.">
          <InlineStack align="end">
            <Button
              onClick={() => {
                void navigate(helpPath);
              }}
            >
              Visit Help Center
            </Button>
          </InlineStack>
        </SettingsCard>
      )}
    </BlockStack>
  );
}
