
import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { AlertController } from 'ionic-angular';

//Service
import { SettingsService } from './../../services/settings';

//Interface
import { SettingsObj } from '../../interfaces/SettingsInterface'


@Component({
  selector: 'page-settings',
  templateUrl: 'settings.html'
})
export class SettingsPage {
  
  cb_awake: boolean = true;
  cb_title: boolean = true ;
  settingsOrientation: string = "1";
  settingTextSize: string = "1"; 
  
  procesingSave = false;
  settings: SettingsObj;



  selectedItem: any;
  icons: string[];
  items: Array<{title: string, note: string, icon: string}>;

  constructor(public navCtrl: NavController,
    private storage: Storage,
    private settingsService: SettingsService,
   private alertCtrl: AlertController) {
    
      this.storage.get('settings').then( sOb => {
        this.settings = sOb;

        this.cb_awake = this.settings.phoneAwake;
        this.cb_title = this.settings.noteTitleOn;
        this.settingsOrientation = this.settings.noteOrientation;
        this.settingTextSize = this.settings.textSize;

      console.log(this.settings);

      } ).catch( () => {
        this.settings = this.settingsService.giveDefaultSertvice();
      });

      

  }


  presentAlert() {
    let alert = this.alertCtrl.create({
      title: 'Success',
      subTitle: 'Settings have been saved',
      buttons: ['Dismiss']
    });
    alert.present();
  }

  presentAlertError() {
    let alert = this.alertCtrl.create({
      title: 'Error',
      subTitle: 'Settings could not be saved',
      buttons: ['Dismiss']
    });
    alert.present();
  }


  saveSettings(){
    this.procesingSave = true;
    
    this.settings.phoneAwake = this.cb_awake;
    this.settings.noteTitleOn = this.cb_title;
    this.settings.noteOrientation = this.settingsOrientation;
    this.settings.textSize = this.settingTextSize;
    
    this.storage.set('settings', this.settings).then(
      () => {
        this.procesingSave = false;
        this.presentAlert();
      }
    ).catch(
      () => {
        this.procesingSave = false;
        this.presentAlert();
      }
    );


  }


}
