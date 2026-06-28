import React from 'react';
import './Home.css';

import heroImg from '../assets/img/hero/hero-img.png';
import StatsCard from '../components/StatsCard';
import ContactForm from '../components/ContactForm';
import { Link } from 'react-router-dom';

import { FaQuoteLeft, FaStar } from "react-icons/fa";
import { useRef, useState } from "react";

const stats = [
  { value: "500+", label: "Потребители" },
  { value: "2000+", label: "Ремонти, зареждания и такси" },
  { value: "1000+", label: "Автомобила" },
  { value: "300+", label: "Отзиви" },
  { value: "4.7", label: "Рейтинг" },
];

const testimonials = [
  {
    name: "Zornitsa Milenova",
    initials: "ZM",
    text: "Изключително удобен инструмент! Вече не пропускам нито един разход по колата си.",
  },
  {
    name: "Ivan Petrov",
    initials: "IP",
    text: "Най-доброто приложение за проследяване на разходи. Много съм доволен.",
  },
  {
    name: "Georgi Dimitrov",
    initials: "GD",
    text: "Напомнянията ме спасяват всеки месец. Страхотна идея!",
  },
  {
    name: "Maria Ivanova",
    initials: "MI",
    text: "Много лесно за използване и много полезно за семейството ми.",
  },
  {
    name: "Nikolay Hristov",
    initials: "NH",
    text: "Следя всичко за колата си на едно място. Перфектно!",
  },
  {
    name: "Petar Angelov",
    initials: "PA",
    text: "UI-то е супер чисто и приятно. Браво на екипа!",
  },
  {
    name: "Elena Stoyanova",
    initials: "ES",
    text: "Помага ми да планирам разходите си много по-добре.",
  },
  {
    name: "Dimitar Kolev",
    initials: "DK",
    text: "Най-полезният tool за шофьори, който съм ползвал.",
  },
];

const Home = () => {
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;
  return (
    <>
      {/* ===== HERO ===== */}
      <section id="home" className="custom-hero">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="hero-content">
                <h1>Дигиталният дневник на твоя автомобил</h1>
                <p>
                  Всичко за колата ти на едно място. Следи разходи, ремонти, застраховки и получавай автоматични нотификации.
                </p>

                <Link
                  to={isLoggedIn ? "/vehicles" : "/register"}
                  className="main-btn btn-hover nav-btn register-btn mt-4"
                >
                  {isLoggedIn ? "Виж моите автомобили" : "Пробвай БЕЗПЛАТНО"}
                </Link>
              </div>
            </div>

            <div className="col-lg-6">
              <img src={heroImg} alt="CallataMy Diary" className="img-fluid" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="stats-section">
        <div className="container">
          <StatsCard stats={stats} />
        </div>
        <div className="stats-divider"></div>
      </section>

      {/* ===== FEATURES ===== */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-title text-center">
            <h2>Какво предлага CallataMy?</h2>
            <p>Всички инструменти, от които се нуждаеш, за да поддържаш автомобила си.</p>
          </div>

          <div className="row g-4">
            {/* Картичка 1: Разходи */} <div className="col-md-6 col-lg-3"> <div className="feature-card"> <div className="feature-icon"> <i className="lni lni-wallet"></i> {/* Използваме вградените LineIcons от твоя темплейт */} </div> <h3>Следене на разходи</h3> <p>Въвеждай всяко зареждане на гориво, такси, паркинг и аксесоари. Разбери точно колко ти струва колата на километър.</p> </div> </div> {/* Картичка 2: Сервиз */} <div className="col-md-6 col-lg-3"> <div className="feature-card"> <div className="feature-icon"> <i className="lni lni-cog"></i> </div> <h3>Сервизна история</h3> <p>Записвай всеки ремонт, смяна на масла, филтри или гуми. Пази пълно досие на ремонтите в дигиталния си профил.</p> </div> </div> {/* Картичка 3: Напомняния */} <div className="col-md-6 col-lg-3"> <div className="feature-card"> <div className="feature-icon"> <i className="lni lni-alarm-clock"></i> </div> <h3>Умни напомняния</h3> <p>Край на закъснелите плащания. Получавай известия преди да изтече Гражданската, Каското, ГТП или Винетката ти.</p> </div> </div> {/* Картичка 4: Статистика */} <div className="col-md-6 col-lg-3"> <div className="feature-card"> <div className="feature-icon"> <i className="lni lni-stats-up"></i> </div> <h3>Подробна статистика</h3> <p>Преглеждай интерактивни графики за месечния и годишния разход. Анализирай консумацията и планирай бюджета си.</p> </div> </div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section id="testimonials" className="testimonials-section">
        <div className="container">

          <div className="section-title text-center">
            <h2>Отзиви</h2>
            <p>Какво мислят другите за нас</p>
          </div>

          <div className="testimonial-carousel">

            {testimonials.map((t, index) => (
              <div key={index} className="testimonial-card">

                <FaQuoteLeft className="quote-icon" />

                <div className="stars">
                  {[...Array(5)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>

                <p className="testimonial-text">{t.text}</p>

                <div className="testimonial-divider" />

                <div className="testimonial-user">
                  <div className="avatar">{t.initials}</div>
                  <div>
                    <strong>{t.name}</strong>
                  </div>
                </div>

              </div>
            ))}

          </div>

        </div>
      </section>

      <section id="partners" className="partners-section">
        <div className="container">

          <div className="section-title text-center">
            <h2>Партньори</h2>
            <p>Пишете ни, ако искате да станете наш партньор</p>
          </div>

          <div className="partners-carousel">

            {/* временно 1 лого */}
            <div className="partner-logo">
              <img
                src="https://www.fmi.uni-sofia.bg/sites/default/files/diplomirane.png"
                alt="Partner Logo"
              />
            </div>

          </div>

        </div>
        <div className="stats-divider"></div>
      </section>

      {/* ===== CONTACT SECTION ===== */}
      <section id="contact" className="contact-section">
        <div className="container">

          <div className="section-title text-center">
            <h2>Контакт</h2>
            <p>Имате въпрос, идея или предложение? Пишете ни и ще се свържем с вас възможно най-скоро!</p>
          </div>

          <ContactForm />

        </div>
      </section>
    </>
  );
};

export default Home;