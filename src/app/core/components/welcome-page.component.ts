import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-welcome-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './welcome-page.component.html',
  styles: [`
    .welcome-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #E98300 0%, #ff6b35 50%, #ff9900 100%);
      padding: 2rem;
      font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      position: relative;
      overflow: hidden;
    }

    .welcome-container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.08) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
      z-index: 1;
    }

    /* Formes de fond animées */
    .background-shapes {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 2;
    }

    .shape {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.15);
      animation: float 6s ease-in-out infinite;
      box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
    }

    .shape-1 {
      width: 80px;
      height: 80px;
      top: 20%;
      left: 10%;
      animation-delay: 0s;
    }

    .shape-2 {
      width: 120px;
      height: 120px;
      top: 60%;
      right: 15%;
      animation-delay: 2s;
    }

    .shape-3 {
      width: 60px;
      height: 60px;
      bottom: 20%;
      left: 20%;
      animation-delay: 4s;
    }

    .shape-4 {
      width: 100px;
      height: 100px;
      top: 30%;
      right: 30%;
      animation-delay: 1s;
    }

    .shape-5 {
      width: 60px;
      height: 60px;
      top: 70%;
      left: 5%;
      animation-delay: 3s;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.08);
    }

    .shape-6 {
      width: 140px;
      height: 140px;
      top: 10%;
      right: 5%;
      animation-delay: 2.5s;
      background: rgba(255, 255, 255, 0.05);
    }

    .shape-7 {
      width: 40px;
      height: 40px;
      bottom: 30%;
      right: 20%;
      animation-delay: 4.5s;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.12);
    }

    @keyframes float {
      0%, 100% { 
        transform: translateY(0px) rotate(0deg) scale(1); 
        opacity: 0.8;
      }
      25% { 
        transform: translateY(-15px) rotate(90deg) scale(1.1); 
        opacity: 1;
      }
      50% { 
        transform: translateY(-25px) rotate(180deg) scale(0.9); 
        opacity: 0.9;
      }
      75% { 
        transform: translateY(-10px) rotate(270deg) scale(1.05); 
        opacity: 0.95;
      }
    }

    .welcome-card {
      display: flex;
      width: 100%;
      max-width: 1200px;
      height: 700px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 24px;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
      overflow: hidden;
      position: relative;
      z-index: 3;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    /* Section Gauche - 60% */
    .left-section {
      flex: 0 0 60%;
      background: #f5f5f5;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 4rem 3rem;
      position: relative;
      overflow: hidden;
    }

    .left-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
      opacity: 0.3;
    }

    .logo-container {
      margin-top: 1rem;
      z-index: 1;
      flex-shrink: 0;
    }

    .te-logo {
      display: flex;
      align-items: center;
      gap: 20px;
      transition: all 0.3s ease-in-out;
    }

    .logo-symbol {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .circle {
      width: 50px;
      height: 50px;
      background: rgba(255, 255, 255, 0.2);
      border: 3px solid rgba(255, 255, 255, 0.8);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
      font-weight: bold;
    }

    .bars {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .bar {
      height: 6px;
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.9);
      transition: all 0.3s ease;
    }

    .bar-1 { width: 30px; }
    .bar-2 { width: 25px; }
    .bar-3 { width: 20px; }

    .te-logo:hover .bar {
      background: white;
      transform: scaleX(1.1);
    }

    .logo-text {
      display: flex;
      flex-direction: column;
      line-height: 1;
    }

    .te-main {
      font-size: 3rem;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -2px;
      text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
    }

    .te-sub {
      font-size: 1.2rem;
      color: rgba(255, 255, 255, 0.9);
      font-weight: 500;
      text-transform: lowercase;
      letter-spacing: 1px;
    }

    .welcome-message {
      text-align: center;
      color: #E98300;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      transform: translateY(-60px);
    }

    .hello-text {
      font-size: 2.5rem;
      font-weight: 800;
      margin: 0 0 0.5rem 0;
      color: #E98300;
      text-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .subtitle-text {
      font-size: 1.3rem;
      font-weight: 400;
      margin: 1rem 0 0 0;
      color: #1E3A8A;
      max-width: 400px;
      line-height: 1.4;
    }

    .features-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      align-items: center;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: rgba(255, 255, 255, 0.15);
      padding: 0.75rem 1.5rem;
      border-radius: 25px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .feature-icon {
      font-size: 1.2rem;
    }

    .feature-text {
      font-size: 0.9rem;
      font-weight: 500;
      color: white;
    }

    /* Section Droite - 40% */
    .right-section {
      flex: 0 0 40%;
      background: linear-gradient(135deg, #E98300 0%, #ff6b35 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 2rem;
    }

    .content-container {
      text-align: center;
      width: 100%;
    }

    .header-section {
      margin-bottom: 3rem;
    }

    .call-to-action {
      font-size: 2rem;
      font-weight: 800;
      color: #ffffff;
      margin: 0 0 1rem 0;
      line-height: 1.2;
    }

    .description {
      font-size: 1.1rem;
      color: rgba(255, 255, 255, 0.9);
      margin: 0;
      line-height: 1.5;
    }

    .buttons-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      align-items: center;
      margin-bottom: 3rem;
    }

    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 1.25rem 2.5rem;
      border-radius: 16px;
      font-size: 1.1rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      min-width: 250px;
      border: none;
      text-decoration: none;
      position: relative;
      overflow: hidden;
    }

    .btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .btn:hover::before {
      left: 100%;
    }

    .btn-primary {
      background: linear-gradient(135deg, #1E3A8A 0%, #1e40af 100%);
      color: #ffffff;
      box-shadow: 0 8px 25px rgba(30, 58, 138, 0.4);
    }

    .btn-primary:hover {
      transform: translateY(-4px) scale(1.02);
      box-shadow: 0 15px 35px rgba(30, 58, 138, 0.6);
    }

    .btn-secondary {
      background: #1E3A8A;
      color: #ffffff;
      border: 3px solid #1E3A8A;
      box-shadow: 0 4px 15px rgba(30, 58, 138, 0.2);
    }

    .btn-secondary:hover {
      background: #1e40af;
      color: white;
      transform: translateY(-4px) scale(1.02);
      box-shadow: 0 12px 30px rgba(30, 58, 138, 0.4);
    }

    .btn-icon {
      font-size: 1.3rem;
    }

    .btn-text {
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .btn-arrow {
      font-size: 1.2rem;
      font-weight: 900;
      transition: transform 0.3s ease;
    }

    .btn:hover .btn-arrow {
      transform: translateX(5px);
    }

    .footer-info {
      text-align: center;
    }

    .info-text {
      color: #64748b;
      font-size: 0.9rem;
      margin-bottom: 1rem;
    }

    .rating {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .stars {
      font-size: 1.1rem;
    }

    .rating-text {
      color: #E98300;
      font-weight: 700;
      font-size: 1rem;
    }

    /* Responsive Design */
    @media (max-width: 1024px) {
      .welcome-card {
        max-width: 1000px;
        height: 650px;
      }

      .left-section {
        padding: 3rem 2rem;
      }

      .right-section {
        padding: 2.5rem 1.5rem;
      }

      .hello-text {
        font-size: 2.2rem;
      }

      .call-to-action {
        font-size: 1.8rem;
      }
    }

    @media (max-width: 768px) {
      .welcome-card {
        flex-direction: column;
        height: auto;
        max-width: 600px;
      }

      .left-section {
        flex: none;
        padding: 2.5rem 2rem;
        min-height: 400px;
      }

      .right-section {
        flex: none;
        padding: 2.5rem 2rem;
        min-height: 350px;
      }

      .hello-text {
        font-size: 2rem;
      }

      .subtitle-text {
        font-size: 1.1rem;
      }

      .call-to-action {
        font-size: 1.6rem;
        margin-bottom: 0.75rem;
      }

      .description {
        font-size: 1rem;
      }

      .btn {
        min-width: 220px;
        padding: 1rem 2rem;
        font-size: 1rem;
      }

      .te-main {
        font-size: 2.5rem;
      }

      .te-sub {
        font-size: 1rem;
      }
    }

    @media (max-width: 480px) {
      .welcome-container {
        padding: 1rem;
      }

      .welcome-card {
        border-radius: 20px;
      }

      .left-section {
        padding: 2rem 1.5rem;
        min-height: 350px;
      }

      .right-section {
        padding: 2rem 1.5rem;
        min-height: 300px;
      }

      .hello-text {
        font-size: 1.8rem;
      }

      .subtitle-text {
        font-size: 1rem;
      }

      .te-main {
        font-size: 2.2rem;
      }

      .te-sub {
        font-size: 0.9rem;
      }

      .call-to-action {
        font-size: 1.4rem;
      }

      .description {
        font-size: 0.9rem;
      }

      .btn {
        min-width: 200px;
        padding: 0.875rem 1.75rem;
        font-size: 0.95rem;
      }

      .feature-item {
        padding: 0.5rem 1rem;
        font-size: 0.8rem;
      }
    }
  `]
})
export class WelcomePageComponent {
  constructor() {}
}
