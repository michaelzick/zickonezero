import '../styles/globals.scss';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import isPropValid from '@emotion/is-prop-valid';
import { StyleSheetManager } from 'styled-components';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '../src/store';

import CityBackdrop from '../src/components/city/CityBackdrop';
import FastTravelTransition from '../src/components/city/FastTravelTransition';
import WeatherCanvas from '../src/components/city/WeatherCanvas';
import PageAnalytics from '../src/components/PageAnalytics';
import SiteAnalyticsScripts from '../src/components/SiteAnalyticsScripts';
import { CurrentPathContext } from '../src/hooks/useCurrentPath';
import { markCityStarted } from '../src/lib/city/powerOn';
import { isHomePath, normalizeRoutePath } from '../src/lib/city/routes';
import { AppThemeProvider } from '../src/theme/ThemeContext';
import FontVariables from '../src/theme/FontVariables';
import ThemeColorMeta from '../src/theme/ThemeColorMeta';
import { Container } from '../styles';
import { PageLayer } from '../styles/city';

// Preserve custom component props while filtering styling props on native elements.
const shouldForwardProp = (prop: string, target: unknown) =>
  typeof target !== 'string' || isPropValid(prop);

function MyApp({
  Component, pageProps, router,
}: AppProps) {
  // Power-on effects play on the first page only; later pages arrive lit.
  useEffect(markCityStarted, []);

  return (
    <StyleSheetManager shouldForwardProp={shouldForwardProp} enableVendorPrefixes>
      <Provider store={store}>
        <AppThemeProvider>
          <FontVariables />
          <ThemeColorMeta />
          <Container>
            {/* Google Analytics and Mixpanel, a few seconds after the page loads. */}
            <SiteAnalyticsScripts />
            <PageAnalytics />

            <Head>
              <meta name="viewport" content="width=device-width, initial-scale=1" />
              <link rel="icon" href="/img/favicon/favicon.ico" sizes="any" />
              <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon/favicon-32x32.png" />
              <link rel="icon" type="image/png" sizes="16x16" href="/img/favicon/favicon-16x16.png" />
              <link rel="apple-touch-icon" href="/img/favicon/apple-touch-icon.png" />
              <link rel="manifest" href="/img/favicon/site.webmanifest" />
            </Head>

            {/* The persistent city: mounted once, alive across page changes. */}
            <CityBackdrop pathname={router.pathname} />
            <WeatherCanvas
              dimmed={!isHomePath(router.pathname)}
              snow={normalizeRoutePath(router.pathname) === '/about'}
            />

            <PageLayer>
              <CurrentPathContext.Provider value={normalizeRoutePath(router.pathname)}>
                <Component {...pageProps} />
              </CurrentPathContext.Provider>
            </PageLayer>

            <FastTravelTransition />
          </Container>
        </AppThemeProvider>
      </Provider>
    </StyleSheetManager>
  );
}

export default MyApp;
