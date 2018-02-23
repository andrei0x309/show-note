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
  timeOutCheck: { 1: boolean; } = { 1:false };


  MsgObj: Array<String> = ["", "", ""];

  note: NoteEntity = {
    id: '',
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


generateNewId(lastId: string): string{
if(lastId == null){
  return 'a';
}else{
  let lastLetter = lastId[lastId.length - 1];
  if(lastLetter === 'z'){
    return lastId+'a';
  }else{
    return lastId.replace(/.$/,String.fromCharCode(lastLetter.charCodeAt(0)+1));
  }
 }
}


  presentAlert() {
    let alert = this.alertCtrl.create({
      title: 'Success',
      subTitle: 'All your notes have been deleted.',
      buttons: ['Dismiss']
    });
    alert.present();
  }

  presentMsg() {
    if(this.timeOutCheck[1] == false){
      this.timeOutCheck[1] = true;
      this.showAddMsg = true;
      setTimeout(() => {
        this.timeOutCheck[1] = false;
        this.showAddMsg = false;
      }, 2500);
    }
  }



  sureClearNotes() {
    this.storage.keys().then(keys => {
      keys.forEach(key => {
        if(key.indexOf('note-') != -1)  
        this.storage.remove(key);
      });
      this.storage.remove('lastIdNObj');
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

      this.storage.get('lastIdNObj').then( 
        nid => {
          console.log(nid);
          nid = this.generateNewId(nid);
          console.log(nid);
          this.storage.set('lastIdNObj', nid);
          this.storage.set('note-' + nid, { id:nid, title:this.note.title, message:this.note.message }).then(
            // Test 
            () =>{
             this.storage.get('note-' + nid).then(
              n => {
                console.log(n);
              }
             );
          }); 
        }
      );

      this.showAddSpiner = false
      this.MsgObj[0] = "Your note was added.";
      this.MsgObj[1] = "success";
      this.presentMsg()




    }
  }






}
