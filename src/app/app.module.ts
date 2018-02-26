import { BrowserModule } from '@angular/platform-browser';
import { ErrorHandler, NgModule } from '@angular/core';
import { IonicApp, IonicErrorHandler, IonicModule } from 'ionic-angular';

import { IonicStorageModule } from '@ionic/storage';

import { ShowNoteApp } from './app.component';
import { HomePage } from '../pages/home/home';
import { AddNotePage } from '../pages/addNote/addNote';
import { EditNotePage } from '../pages/editNote/editNote';
import { SettingsPage } from '../pages/settings/settings';
import { ShowNotePage } from '../pages/showNote/showNote';
import { AboutPage } from '../pages/about/about';

import { ScreenOrientation } from '@ionic-native/screen-orientation';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { Insomnia } from '@ionic-native/insomnia';

import { PageFilterPipe } from '../pipes/menuPagePipe';
import { SettingsService } from '../services/settings';


@NgModule({
  declarations: [
    ShowNoteApp,
    HomePage,
    SettingsPage,
    AddNotePage,
    EditNotePage,
    ShowNotePage,
    AboutPage,
    PageFilterPipe
  ],
  imports: [
    BrowserModule,
    IonicModule.forRoot(ShowNoteApp),
    IonicStorageModule.forRoot()
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    ShowNoteApp,
    HomePage,
    SettingsPage,
    AddNotePage,
    EditNotePage,
    ShowNotePage,
    AboutPage,
  ],
  providers: [
    StatusBar,
    SplashScreen,
    ScreenOrientation,
    SettingsService,
    Insomnia,
    {provide: ErrorHandler, useClass: IonicErrorHandler}
  ]
})
export class AppModule {}
