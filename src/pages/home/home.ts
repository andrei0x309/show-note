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
  idsNotes: Array<string> = [];
  noNotes: boolean = false;
  notesPerPage:number = 8;
  notesAddPerScroll:number = 4;
  noMoreNotes: boolean = false;
  showNoMoreNotesCheck: boolean = false;
  deleteSpinner:boolean = false;
  timeOutCheck: { 1: boolean; } = { 1:false };

  protoSettingOrderRecent = true;

  
  constructor(public navCtrl: NavController, private storage: Storage, private alertCtrl: AlertController, private events: Events,) {
 
    this.storage.keys().then(keys => {
    this.idsNotes = keys.filter(k => k.indexOf('note-') !== -1);
    if(this.protoSettingOrderRecent) this.idsNotes = this.idsNotes.reverse();
        if ( this.idsNotes.length > 0) {
          let c = { count:0 };

          this.idsNotes.some( (noteKey):boolean => {
            let a = false;
            this.storage.get(noteKey).then( note => {
              if (c.count > (this.notesPerPage)) {
                throw new Error();
              } 
              this.items.push( note );
              c.count++;
              console.log(this.items);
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

  deleteNote(noteid: string ) {
    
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
            this.deleteSpinner = true;
            this.storage.get('lastIdNObj').then ( lid => {
              if( noteid == lid){
                let nid;
                if(this.protoSettingOrderRecent){
                    this.items.shift();
                    this.idsNotes.shift();
                    nid =  this.idsNotes[0];
                  }else {
                  this.items.pop();
                  this.idsNotes.pop();
                   nid = this.idsNotes[this.idsNotes.length-1];
                  }

                  this.storage.set('lastIdNObj', nid);
                  this.storage.remove(lid);
                  this.deleteSpinner = false;
                
              }else{
                let noteSearch = noteid;
                  let indeXofNote;
                  this.items.some( (n,i) => {
                    if(n.id == noteSearch ){
                      indeXofNote = i;
                      return true;
                    }
                  } );
                  console.log(indeXofNote);

                  //this.items.splice(indeXofNote,1); 
                  //this.idsNotes.splice(indeXofNote,1);
                 //this.storage.remove(lid);
                  //this.deleteSpinner = false;
              }

            });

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
    if(this.timeOutCheck[1] == false){
      this.timeOutCheck[1] = true;
    setTimeout(() => {
      this.showNoMoreNotesCheck = false;
      this.timeOutCheck[1] = false;
    }, 5000);
    }
  }



  doInfinite(infiniteScroll) {
    
    console.log(this.items);
    
    if(!this.noMoreNotes){

      console.log('Begin async operation');
    infiniteScroll.complete();

    setTimeout(() => {
      let ob = this;
      for (let i = 0; i < this.notesAddPerScroll; i++) {
        let nextIndex = (this.idsNotes.indexOf('note-'+this.items[this.items.length-1].id) +i+1 );
        if(nextIndex > this.idsNotes.length -1 ) {
          ob.noMoreNotes = true;
          ob.showNoMoreNotes();
          continue;
        }
        ob.storage.get(this.idsNotes[nextIndex]).then(
          el => {
            if(el == null){
              ob.noMoreNotes = true;
              ob.showNoMoreNotes();
            }else{
              ob.items.push(el);
          } 
          },
          () => {
            ob.noMoreNotes = true;
            ob.showNoMoreNotes();
          }
        );
      }

      console.log('Async operation has ended');
      infiniteScroll.complete();
    }, 500);

    }else{
      this.showNoMoreNotes();
      infiniteScroll.complete();
    }
    
   
  }



}

