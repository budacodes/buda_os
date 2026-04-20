import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'paint-app',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="padding:20px">
      <h1>🎨 Angular Paint</h1>
      <p>Rodando dentro do seu OS 😎</p>
    </div>
  `,
})
export class AppComponent {}
