import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { Storage } from '@ionic/storage';
import { AlertController } from 'ionic-angular';
import { Events } from 'ionic-angular';

// Import note Interface 
import { NoteEntity } from '../../interfaces/NoteEntity';


@Component({
  selector: 'page-home',
  templateUrl: 'home.html'
})
export class HomePage {

  items: Array<NoteEntity> = [];
  noNotes: boolean = false;

  


  constructor(public navCtrl: NavController, private storage: Storage, private alertCtrl: AlertController, private events: Events,) {
    this.events = this.events; // Just to get rid of the stupid "unused" warning
    this.storage.keys().then(keys => {
    let notes = keys.filter(k => k.indexOf('note') !== -1);
        if (notes.length > 0) {
          notes.forEach( noteKey => {
            this.storage.get(noteKey).then(note => {
              this.items.push( note );
            }).catch(_ => console.log('fail to get key'));
          });
         console.log(this.items);
        }else {
          this.noNotes = true;
        }
      });

  }

  openAddNote(){
    this.events.publish('page:open', 1, 'page');
  }

  openEditNote(id: number){
    this.events.publish('page:open', id, 'edit-note');
  }

 openShowNote(id: number){
    this.events.publish('page:open', id, 'show-note');
  }

  deleteNote(noteid: number ) {
    
    let alert = this.alertCtrl.create({
      title: `Delete Note [${noteid}]`,
      message: 'Are you sure?<br>(this action can\'t be undone.)' ,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            
          }
        },
        {
          text: 'Delete',
          handler: () => {
            
            let delIndex = this.items.findIndex(e=>e.id == noteid);
            if(delIndex != -1) this.items.splice(delIndex, 1);
            this.storage.remove('note'+noteid);
            if (this.items.length < 1) {
              this.noNotes = true;
            }
          }
        }
      ]
    });

    alert.present();
  }




  doInfinite(infiniteScroll) {
    /*
    console.log('Begin async operation');
    infiniteScroll.complete();
    
    setTimeout(() => {
      for (let i = 0; i < 30; i++) {
        this.items.push( this.items.length );
      }

      console.log('Async operation has ended');
      infiniteScroll.complete();
    }, 500);
   */
  }



}

