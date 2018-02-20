import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

// Import note Interface 
//import { NoteEntity } from '../../interfaces/NoteEntity';

@Component({
  selector: 'page-show-note',
  templateUrl: 'showNote.html'
})
export class ShowNotePage {
  
  
  passedObject = this.navParams.get('passedObject');
  
  selectedItem: any;
  icons: string[];
  items: Array<{title: string, note: string, icon: string}>;

  constructor(public navCtrl: NavController, public navParams: NavParams) {
    // If we navigated to this page, we will have an item available as a nav param
    this.selectedItem = navParams.get('item');
 



  }
 /*
  itemTapped(event, item) {
    // That's right, we're pushing to ourselves!
    this.navCtrl.push(SettingsPage, {
      item: item
    });
  }*/
}
