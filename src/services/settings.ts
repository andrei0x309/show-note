import { SettingsObj } from './../interfaces/SettingsInterface';
import {Injectable} from "@angular/core";


@Injectable()
export class SettingsService {
  constructor() {
    
  }

  public giveDefaultSertvice(): SettingsObj {
    let sRet:SettingsObj = {
       key:"settings",
       phoneAwake: true,
       noteTitleOn: true,
       noteOrientation: "1",
       textSize: "1"
    }
    return sRet;
  }
}