import 'zone.js';

import { importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { BrowserModule, createApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app';

async function bootstrap() {
  const app = await createApplication({
    providers: [importProvidersFrom(BrowserModule), provideZoneChangeDetection()],
  });

  const injector = app.injector;

  const el = createCustomElement(AppComponent, { injector });

  if (!customElements.get('paint-app')) {
    customElements.define('paint-app', el);
  }
}

bootstrap();
