

import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { ScreenOrientation } from '@ionic-native/screen-orientation';


// Import note Interface 
import { NoteEntity } from '../../interfaces/NoteEntity';
import { SettingsObj } from './../../interfaces/SettingsInterface';

//Service
import { SettingsService } from './../../services/settings';

@Component({
  selector: 'page-show-note',
  templateUrl: 'showNote.html'
})
export class ShowNotePage {
  
  
  passedObject = this.navParams.get('passedObject');
  noteIdInvalid: boolean = false;

  
  phoneOnlyConstructor = (): void => {
  //this.screenOrientation.lock(this.screenOrientation.ORIENTATIONS.LANDSCAPE);
  }




 settings: SettingsObj;

  note: NoteEntity = {
    id: 0,
    title: '',
    message: ''
  };

  constructor(public navCtrl: NavController,
     public navParams: NavParams,
     private storage: Storage,
     //public screenOrientation: ScreenOrientation,
     private settingsService: SettingsService) {
      
      this.storage.get('settings').then( sOb => {
        this.settings = sOb;
      } ).catch( () => {
        this.settings = this.settingsService.giveDefaultSertvice();
      });

      //this.phoneOnlyConstructor();
    
    
    let noteId = 'note'+this.passedObject;

    this.storage.get(noteId).then(
     // Got Note
      note => {
        this.note = note;
      }).catch( _ => {
      this.noteIdInvalid = true;
    });




  }
 /*
  itemTapped(event, item) {
    // That's right, we're pushing to ourselves!
    this.navCtrl.push(SettingsPage, {
      item: item
    });
  }*/
}
