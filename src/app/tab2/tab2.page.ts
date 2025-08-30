import { IONIC_STANDALONE } from 'src/ionic-standalone';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ExploreContainerComponent } from '../explore-container/explore-container.component';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [CommonModule,
    FormsModule,
    IONIC_STANDALONE,
    RouterModule, ExploreContainerComponent]
})
export class Tab2Page {

  constructor() {}

}
