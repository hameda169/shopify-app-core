import { BlockStack, Card, InlineStack, Text } from '@shopify/polaris';

import type { ReactNode } from 'react';

export interface ComingSoonPageProps {
  title: string;
  subtitle: string;
  description: string;
  icon: ReactNode;
  iconBackground?: string;
  /** Buttons shown under the description. */
  children?: ReactNode;
}

/** Placeholder page for a feature that is not built yet. */
export function ComingSoonPage({ title, subtitle, description, icon, iconBackground = '#F1F5F9', children }: ComingSoonPageProps) {
  return (
    <BlockStack gap="600">
      <BlockStack gap="100">
        <Text as="h1" variant="headingLg">
          {title}
        </Text>
        <Text as="p" variant="bodyMd" tone="subdued">
          {subtitle}
        </Text>
      </BlockStack>

      <Card>
        <div style={{ minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ maxWidth: 560, textAlign: 'center' }}>
            <span aria-hidden="true" style={{ display: 'inline-flex', padding: 12, backgroundColor: iconBackground, borderRadius: 8 }}>
              {icon}
            </span>
            <div style={{ height: 12 }} />
            <Text as="h2" variant="headingLg">
              Coming soon
            </Text>
            <div style={{ height: 8 }} />
            <Text as="p" variant="bodyMd" tone="subdued">
              {description}
            </Text>
            <div style={{ height: 16 }} />
            <InlineStack align="center" gap="200">
              {children}
            </InlineStack>
          </div>
        </div>
      </Card>
    </BlockStack>
  );
}
