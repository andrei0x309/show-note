import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { AlertController } from 'ionic-angular';
import { LoadingController } from 'ionic-angular';
import { NavParams } from 'ionic-angular';


// Import note Interface 
import { NoteEntity } from '../../interfaces/NoteEntity';

@Component({
  selector: 'page-edit-note',
  templateUrl: 'editNote.html'
})
export class EditNotePage {

  showClearAll: boolean = true;
  showConfirmClearAll: boolean = false;
  showAddSpiner: boolean = false;
  showAddMsg: boolean = false;


  noteIdInvalid: boolean = false;


  passedObject = this.navParams.get('passedObject');
  MsgObj: Array<String> = ["", "", ""];

  note: NoteEntity = {
    id: 0,
    title: '',
    message: ''
  };

  constructor(private navParams:NavParams,
    public navCtrl: NavController,
     private storage: Storage,
      private alertCtrl: AlertController,
       public loadingCtrl: LoadingController) {

        let noteId = 'note'+this.passedObject;

        this.storage.get(noteId).then(
         // Got Note
          note => {
            this.note = note;
          }).catch( _ => {
          this.noteIdInvalid = true;
        });

  }

 

  presentMsg() {
    this.MsgObj[2] = "x";
    this.showAddMsg = true;
    if (this.MsgObj[2].length > 0) {
      setTimeout(() => {
        this.MsgObj[2] = "";
        this.showAddMsg = false;
      }, 2500);
    }
  }




  editNote() {
    this.showAddSpiner = true;

    if (this.note.title.length == 0 || this.note.message.length == 0) {
      this.showAddSpiner = false
      this.MsgObj[0] = "Title or body of the note should not be empty.";
      this.MsgObj[1] = "error";
      this.presentMsg()

    } else {
      let noteId = 'note'+this.note.id;
      this.storage.set(noteId, this.note).then( _ =>{
      this.MsgObj[0] = "Your edit was saved.";
      this.MsgObj[1] = "success";
      this.presentMsg()
      this.showAddSpiner = false
      } ).catch( _ => {
      this.MsgObj[0] = "There was an error saving your edit.";
      this.MsgObj[1] = "error";
      this.presentMsg()
      this.showAddSpiner = false
      });
       
    }
  }






}
