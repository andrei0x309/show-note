import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { AlertController } from 'ionic-angular';
import { LoadingController } from 'ionic-angular';
import { Events } from 'ionic-angular';

// Import note Interface 
import { NoteEntity } from '../../interfaces/NoteEntity';


@Component({
  selector: 'page-add-note',
  templateUrl: 'addNote.html'
})
export class AddNotePage {

  showClearAll: boolean = true;
  showConfirmClearAll: boolean = false;
  showAddSpiner: boolean = false;
  showAddMsg: boolean = false;

  MsgObj: Array<String> = ["", "", ""];

  note: NoteEntity = {
    id: 0,
    title: '',
    message: ''
  };

  constructor(public navCtrl: NavController,
     private storage: Storage,
      private alertCtrl: AlertController,
       public loadingCtrl: LoadingController,
      private events: Events) {

  }

  backToNotes(){
    this.events.publish('page:open', 0, 'page');
}


  presentAlert() {
    let alert = this.alertCtrl.create({
      title: 'Success',
      subTitle: 'All og your notes have been deleted',
      buttons: ['Dismiss']
    });
    alert.present();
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



  sureClearNotes() {
    this.storage.clear();
    this.storage.keys().then(keys => {
      keys.forEach(key => {
        this.storage.remove(key)
      });
      this.presentAlert()
    });



  }

  addNoteMth() {
    this.showAddSpiner = true;

    if (this.note.title.length == 0 || this.note.message.length == 0) {
      this.showAddSpiner = false
      this.MsgObj[0] = "Title or body of the note should not be empty.";
      this.MsgObj[1] = "error";
      this.presentMsg()

    } else {

      this.storage.keys().then(keys => {
        console.log(keys);
        let lastNote = keys.filter(k => k.indexOf('note') !== -1).slice(-1);
        console.log(lastNote.length);
        if (lastNote.length > 0) {
          console.log(lastNote[0]);
          this.storage.get(lastNote[0]).then(n => {
            this.note.id = n.id + 1;
            this.storage.set('note' + this.note.id, { id:this.note.id, title:this.note.title, message:this.note.message });
            console.log(n);
          }).catch(_ => console.log('fail to get key'));
        } else {
          this.note.id = 1;
          this.storage.set('note' + this.note.id, { id:this.note.id, title:this.note.title, message:this.note.message });
        }
        this.showAddSpiner = false
        this.MsgObj[0] = "Your note was added.";
        this.MsgObj[1] = "success";
        this.presentMsg()

      });

      console.log(this.note.message);
      console.log(this.note.title);
      console.log("triggerd");
    }
  }






}
