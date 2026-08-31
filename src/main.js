/**
 * SmartInv Enterprise Retail - Pure Vanilla JavaScript Entry Point
 * Zero frontend framework dependencies: Pure DOM, Web Audio API, and native IndexedDB
 */

import './index.css';
import { createApp } from './App.js';

const root = document.getElementById('root');
if (root) {
  createApp(root);
}
