import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="brand-logo" [class]="size">
      <img 
        src="assets/brand/te-logo.svg" 
        alt="TE Connectivity Logo" 
        class="te-logo"
        [style.height.px]="height"
        [style.width.px]="width"
      >
    </div>
  `,
  styles: [`
    .brand-logo {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      margin: 0 auto;
    }

    .te-logo {
      height: auto;
      width: auto;
      max-width: 100%;
      display: block;
      margin: 0 auto;
    }

    /* Size variants with improved sizing */
    .brand-logo.small .te-logo {
      height: 48px;
      width: auto;
    }

    .brand-logo.medium .te-logo {
      height: 80px;
      width: auto;
    }

    .brand-logo.large .te-logo {
      height: 120px;
      width: auto;
    }

    .brand-logo.navbar .te-logo {
      height: 50px;
      width: auto;
    }

    .brand-logo.xlarge .te-logo {
      height: 160px;
      width: auto;
    }

    /* Responsive adjustments */
    @media (max-width: 768px) {
      .brand-logo.large .te-logo {
        height: 100px;
      }
      
      .brand-logo.xlarge .te-logo {
        height: 120px;
      }
      
      .brand-logo.medium .te-logo {
        height: 64px;
      }
    }

    @media (max-width: 480px) {
      .brand-logo.large .te-logo {
        height: 80px;
      }
      
      .brand-logo.xlarge .te-logo {
        height: 100px;
      }
      
      .brand-logo.medium .te-logo {
        height: 56px;
      }
    }
  `]
})
export class BrandLogoComponent {
  @Input() size: 'small' | 'medium' | 'large' | 'navbar' | 'xlarge' = 'medium';
  @Input() height?: number;
  @Input() width?: number;
}
