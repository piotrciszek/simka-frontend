import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PublicHeaderComponent } from './public-header/public-header.component';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterModule, PublicHeaderComponent, SidebarComponent],
  templateUrl: './public-layout.component.html',
  styleUrl: './public-layout.component.scss',
})
export class PublicLayoutComponent {}
