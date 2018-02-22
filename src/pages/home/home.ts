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
  notesPerPage:number = 2;
  notesAddPerScroll:number = 2;
  noMoreNotes: boolean = false;
  showNoMoreNotesCheck: boolean = false;


  constructor(public navCtrl: NavController, private storage: Storage, private alertCtrl: AlertController, private events: Events,) {

    this.storage.keys().then(keys => {
    let notes = keys.filter(k => k.indexOf('note') !== -1);
        if (notes.length > 0) {
          let c = { count:0 };

          notes.some( (noteKey):boolean => {
            let a = false;
            this.storage.get(noteKey).then( note => {
              if (c.count > (this.notesPerPage - 1)) {
                throw new Error();
              } 
              this.items.push( note );
              c.count++;
              
            }).catch( () => { a = true; }); 
          if(a) return true;
          });
        }else {
          this.noNotes = true;
        }  
      },
      () => { console.log('fail to get key'); });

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


  showNoMoreNotes(){
    this.showNoMoreNotesCheck = true;

    setTimeout(() => {
      this.showNoMoreNotesCheck = false;
    }, 750);
    
  }



  doInfinite(infiniteScroll) {
    
    if(!this.noMoreNotes){

      console.log('Begin async operation');
    infiniteScroll.complete();
    let lastNote = this.items[ this.items.length -1]; 
    
    
    setTimeout(() => {
      for (let i = 0; i < this.notesAddPerScroll; i++) {
        this.storage.get('note'+(lastNote.id+i+1)).then(
          el => {
            this.items.push(el);
          },
          () => {
            this.noMoreNotes = true;
            this.showNoMoreNotes();
          }
        );
      }

      console.log('Async operation has ended');
      infiniteScroll.complete();
    }, 500);

    }else{
      this.showNoMoreNotes()
    }
    
   
  }



}

