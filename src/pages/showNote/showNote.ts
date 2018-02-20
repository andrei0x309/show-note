import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { ScreenOrientation } from '@ionic-native/screen-orientation';


// Import note Interface 
import { NoteEntity } from '../../interfaces/NoteEntity';

@Component({
  selector: 'page-show-note',
  templateUrl: 'showNote.html'
})
export class ShowNotePage {
  
  
  passedObject = this.navParams.get('passedObject');
  noteIdInvalid: boolean = false;

  note: NoteEntity = {
    id: 0,
    title: '',
    message: ''
  };

  constructor(public navCtrl: NavController,
     public navParams: NavParams,
     private storage: Storage,
     private screenOrientation: ScreenOrientation) {
  
      this.screenOrientation.lock(this.screenOrientation.ORIENTATIONS.LANDSCAPE);
    
    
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
