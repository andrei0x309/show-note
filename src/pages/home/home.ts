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
      title: `Delete Note`, // [${noteid}]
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
            console.log(noteid);
            let ob = this;
            this.storage.get('lastIdNObj').then( lid => {
              
              if( noteid == lid){
                let nid;
                if(ob.protoSettingOrderRecent){
                  ob.items.shift();
                  ob.idsNotes.shift();
                  nid =  ob.idsNotes[0];
                  }else {
                    ob.items.pop();
                    ob.idsNotes.pop();
                   nid = ob.idsNotes[ob.idsNotes.length-1];
                  }
                
                  if(nid == undefined){
                    ob.storage.remove('lastIdNObj');
                    ob.noNotes = true;
                    console.log(ob.noNotes);
                  }else{
                    ob.storage.set('lastIdNObj', nid.split('-')[1]);
                  }

                 
                  ob.storage.remove('note-'+noteid);
                  ob.deleteSpinner = false;
                
              }else{
                let noteSearch = noteid;
                  let indeXofNote;
                  ob.items.some( (n,i) => {
                    if(n.id == noteSearch ){
                      indeXofNote = i;
                      return true;
                    }
                  } );
                  
                  let delKey:string = ob.idsNotes[indeXofNote];
                  ob.storage.remove(delKey);
                  ob.items.splice(indeXofNote,1); 
                  ob.idsNotes.splice(indeXofNote,1);
                  ob.deleteSpinner = false;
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

