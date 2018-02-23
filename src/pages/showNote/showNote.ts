

import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { ScreenOrientation } from '@ionic-native/screen-orientation';
import { Insomnia } from '@ionic-native/insomnia';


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
  this.screenOrientation.lock(this.selectedOrientation[this.settings.noteOrientation]);
   
  if (this.settings.phoneAwake){
    this.insomnia.keepAwake();
  }}
 
 private selectedOrientation = { 1:this.screenOrientation.ORIENTATIONS.PORTRAIT, 2:this.screenOrientation.ORIENTATIONS.LANDSCAPE  };
 private textSizeItems =  { 1:'note-text-size-normal', 2:'note-text-size-large' , 3:'note-text-size-vlarge'  } ;
 textSizeClass: string = 'note-text-size-normal';
 displayTitle: boolean = true;

 settings: SettingsObj;

  note: NoteEntity = {
    id: '',
    title: '',
    message: ''
  };



  constructor(public navCtrl: NavController,
     public navParams: NavParams,
     private storage: Storage,
     public screenOrientation: ScreenOrientation,
     private insomnia: Insomnia, 
     private settingsService: SettingsService) {
      
    // First get the defalut Settings
    this.settings = this.settingsService.giveDefaultSertvice();
      
     // Get the setings from storage
      this.storage.get('settings').then( sOb => {
        if(sOb) this.settings = sOb;
        this.textSizeClass = this.textSizeItems[this.settings.textSize];

     // Only works on phone ( comment when testing only as web app)
      this.phoneOnlyConstructor();

      },
    () => {
      this.phoneOnlyConstructor();
    }
    );

  
    
    
    let noteId = 'note-'+this.passedObject;

    this.storage.get(noteId).then(
     // Got Note
      note => {
        this.note = note;
      }).catch( _ => {
      this.noteIdInvalid = true;
    });




  }
 

  ionViewWillLeave() {
    if (this.settings.phoneAwake){
      this.insomnia.allowSleepAgain();
      this.screenOrientation.unlock();
    }
    
  }

}
