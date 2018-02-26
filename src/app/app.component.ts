import { HomePage } from './../pages/home/home';
import { Component, ViewChild } from '@angular/core';
import { App, Nav, Platform, MenuController, Keyboard, AlertController } from 'ionic-angular';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { Events } from 'ionic-angular';



import { AddNotePage } from '../pages/addNote/addNote';
import { SettingsPage } from '../pages/settings/settings';
import { EditNotePage } from '../pages/editNote/editNote';
import { ShowNotePage } from '../pages/showNote/showNote';
import { AboutPage } from '../pages/about/about';



@Component({
  templateUrl: 'app.html'
})
export class ShowNoteApp {
  @ViewChild(Nav) nav: Nav;

  rootPage: any = HomePage;

  pages: Array<{title: string, component: any, icon: string}>;

  constructor(public platform: Platform,
     public statusBar: StatusBar,
      public splashScreen: SplashScreen,
      private events: Events,
      public menu: MenuController,
      private keyboard: Keyboard,
      private alertCtrl: AlertController,
    private app: App) {
    this.initializeApp();

    // used for an example of ngFor and navigation
    this.pages = [
      { title: 'Your Notes', component: HomePage ,  icon: "home" },
      { title: 'Add Note', component: AddNotePage , icon: "add-circle" },
      { title: 'Settings', component: SettingsPage, icon: "cog" },
      { title: 'About', component: AboutPage, icon: "help-circle" },
      
      // Excluded from the menu
      { title: 'showNote', component: ShowNotePage, icon:null },
      { title: 'editNote', component: EditNotePage, icon:null },
    ];

    
  }


  filterOutPages = [ 'showNote', 'editNote' ];
 

  initializeApp() {
    this.platform.ready().then(() => {
      // Okay, so the platform is ready and our plugins are available.
      // Here you can do any higher level native things you might need.

            // Post Open
      this.events.subscribe('page:open', (objPass, type) => {
            switch (type) {
              case 'edit-note':
              this.openPage({ title: 'editNote', component: EditNotePage }, objPass);
                break;
              case 'show-note':
              this.openPage({ title: 'showNote', component: ShowNotePage }, objPass);
                break;
              case 'page':
              this.openPage(this.pages[objPass]);
              default:
                break;
            } 
        
            
        });

       // console.log();

 // Back Button
 this.platform.registerBackButtonAction(() => {


  let activePortal = this.app._appRoot._loadingPortal.getActive() ||
    this.app._appRoot._modalPortal.getActive() ||
    this.app._appRoot._toastPortal.getActive() ||
    this.app._appRoot._overlayPortal.getActive();

  if (activePortal) {
    activePortal.dismiss();
    return
  } else if (this.menu.isOpen()) {

    this.menu.close();

  } else if (this.keyboard.isOpen()) {
    this.keyboard.close();
    return;
  }
  else {
    if (this.nav.getActive().component != HomePage ) {
      this.nav.setRoot(this.rootPage);  
    } else {

      let alert = this.alertCtrl.create({
        title: 'Close',
        message: 'Do you want to exit the app?',
        buttons: [
          {
            text: 'Yes',
            handler: () => {
              this.platform.exitApp();
            }
          },
          {
            text: 'No',
            role: 'cancel',
            handler: () => {
              // console.log('Clicked NU');
            }
          }
        ]
      });
      alert.present();
    }


  }
});


      this.statusBar.styleDefault();
      this.splashScreen.hide();


    });
  }


  openPage(page, obPass = null) {
    // close the menu when clicking a link from the menu
    // navigate to the new page if it is not the current page
    if (page.title == 'Your Notes') {
      this.nav.setRoot(page.component);
    } else if (obPass == null  ) {
      this.nav.setRoot(page.component);
    } else {
      this.nav.setRoot(page.component, { passedObject: obPass });
    }
  }

}
