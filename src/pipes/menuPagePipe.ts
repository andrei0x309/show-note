import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'pageFilterPipe',
    pure: false
})
export class PageFilterPipe implements PipeTransform {
    transform(items: any[], filter: String[]): any {
        
        //console.log(items);
        
        if (!items || !filter) {
            return items;
        }
        // filter items array, items which match and return true will be
        // kept, false will be filtered out
        return items.filter(item => {
            let check: boolean = true;
            filter.forEach( el => {
                if(item.title.indexOf(el) !== -1)
                check = false;
            } );
            return check;    
        });
    }
}