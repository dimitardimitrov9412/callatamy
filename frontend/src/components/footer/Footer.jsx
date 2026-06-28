import React from "react";
import "./Footer.css";

import { FaFacebook, FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">

        <div className="footer-grid">

          {/* BRAND */}
          <div className="footer-col">
            <h3>CallataMy</h3>
            <p>
              Дигиталният дневник на твоя автомобил. Следи разходи, ремонти и
              всичко важно на едно място.
            </p>
          </div>

          {/* LINKS */}
          <div className="footer-col">
            <h4>Навигация</h4>
            <ul>
              <li><a href="#home">Начало</a></li>
              <li><a href="#features">Услуги</a></li>
              <li><a href="#partners">Партньори</a></li>
              <li><a href="#contact">Контакт</a></li>
            </ul>
          </div>

          {/* CONTACT */}
          <div className="footer-col">
            <h4>Контакт</h4>
            <p>Email: ddimitar94@gmail.com</p>
            <p>София, България</p>
          </div>

          {/* SOCIAL */}
          <div className="footer-col">
            <h4>Последвай ни</h4>

            <div className="socials">
              <a href="#"><FaFacebook /></a>
              <a href="#"><FaInstagram /></a>
              <a href="#"><FaLinkedin /></a>
            
            </div>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CallataMy. All rights reserved.</p>
        </div>

      </div>
    </footer>
  );
}