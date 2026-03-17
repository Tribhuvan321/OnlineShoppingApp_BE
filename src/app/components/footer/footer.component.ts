import { Component } from '@angular/core';

/**
 * Footer Component
 * Displays footer information including copyright and contact details
 */
@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
  currentYear: number = new Date().getFullYear();
}
