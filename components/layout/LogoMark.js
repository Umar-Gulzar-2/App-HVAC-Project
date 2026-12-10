import React from 'react';
import { Image } from 'react-native';

/**
 * LogoMark — HVAC Comply brand mark (snowflake + check, no enclosing shape).
 * Icon only, the way top SaaS products do it (Linear, Notion, Stripe):
 * the symbol carries the brand; the app name lives in the store listing
 * and the phone home screen. No wordmark, no tagline — those make the
 * mark look like a social profile instead of a product.
 * Dark version on light backgrounds; light version on navy.
 */
export default function LogoMark({ size = 'md', light = false, testID }) {
  // The mark renders on the sign-in screens only. A signed-in home leads with
  // the person and their work, not the brand (Apple HIG: a title is more
  // helpful than a logo in a navigation bar), so "auth + home" is no longer a
  // thing. Sizes: auth screens 52–60px (brand presence), small contexts (sm)
  // 34px. Nav-bar size (24–32px) is not used in this app.
  const markSize = size === 'lg' ? 60 : size === 'sm' ? 34 : 52;

  return (
    <Image
      testID={testID || 'logo-mark'}
      source={
        light
          ? require('../../assets/images/logo-mark-light.png')
          : require('../../assets/images/logo-mark.png')
      }
      style={{ width: markSize, height: markSize }}
      resizeMode="contain"
    />
  );
}
