import { useEffect, useState } from "react";
import Prayer from "./component/Prayer";

function App() {
  const [prayerTime, setPrayerTime] = useState({});
  const [dateTime, setDateTime] = useState("");
  const [city, setCity] = useState("Mansoura");
  const [hijriDate, setHijriDate] = useState("");

  const cities = [
    { name: "المنصورة ", value: "Mansoura" },
    { name: "المحله الكبري ", value: "El-Mahalla El-Kubra" },
    { name: "القاهرة ", value: "cairo" },
    { name: "الأسكندرية ", value: "Alexandria" },
    { name: "الجيزة ", value: "Giza" },
    { name: "أسوان ", value: "Aswan" },
  ];
  const getTodayDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const year = today.getFullYear();

    return `${day}-${month}-${year}`;
  };

  useEffect(() => {
    const fetchPrayerTimes = async () => {
      try {
        const todayDate = getTodayDate();
        const response = await fetch(
          `https://api.aladhan.com/v1/timingsByCity/${todayDate}?city=${city}&country=Eg`
        );
        const dataPrayer = await response.json();
        console.log(dataPrayer.data);
        setPrayerTime(dataPrayer.data.timings);
        // setDateTime(dataPrayer.data.date.gregorian.date);
        const hijri = dataPrayer.data.date.hijri;
        setHijriDate(
          `${hijri.weekday.ar} - ${hijri.day} ${hijri.month.ar} ${hijri.year} هـ`
        );

        setDateTime(
          `${hijri.weekday.ar} - ${dataPrayer.data.date.gregorian.date} م`
        );
      } catch (error) {
        console.error(error);
      }
    };
    fetchPrayerTimes();
  }, [city]);

  const formatTime = (time) => {
    if (!time) {
      return `00:00`;
    }

    let [hours, minutes] = time.split(":").map(Number);
    const perd = hours >= 12 ? "مساءً" : "صباحاً";
    hours = hours % 12 || 12;

    return `${hours}:${minutes < 10 ? "0" + minutes : minutes} ${perd}`;
  };

  // ffffff

  const [nextPrayer, setNextPrayer] = useState("");
  const [countdown, setCountdown] = useState("");
  const convertToDate = (time) => {
    const [hours, minutes] = time.split(":").map(Number);
    const now = new Date();
    return new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes
    );
  };
  useEffect(() => {
    if (!prayerTime.Fajr) return;

    const prayers = [
      { name: "الفجر", time: prayerTime.Fajr },
      { name: "الظهر", time: prayerTime.Dhuhr },
      { name: "العصر", time: prayerTime.Asr },
      { name: "المغرب", time: prayerTime.Maghrib },
      { name: "العشاء", time: prayerTime.Isha },
    ];

    const updateNextPrayer = () => {
      const now = new Date();
      let next = null;

      for (let prayer of prayers) {
        const prayerDate = convertToDate(prayer.time);
        if (prayerDate > now) {
          next = prayer;
          break;
        }
      }

      // لو كل الصلوات عدّت → الفجر بتاع بكرة
      if (!next) {
        next = prayers[0];
        const tomorrow = convertToDate(next.time);
        tomorrow.setDate(tomorrow.getDate() + 1);
        next.date = tomorrow;
      } else {
        next.date = convertToDate(next.time);
      }

      setNextPrayer(next.name);

      const diff = next.date - now;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setCountdown(
        `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
      );
    };

    updateNextPrayer();
    const interval = setInterval(updateNextPrayer, 1000);

    return () => clearInterval(interval);
  }, [prayerTime]);

  <Prayer
    name="الفجر"
    time={formatTime(prayerTime.Fajr)}
    active={nextPrayer === "الفجر"}
  />;

  // fffffffffffffffffff//
  return (
    <section>
      <div className="container">
        <div className="topSection">
          <div className="city">
            <h3>المدينة</h3>
            <select name="" id="" onChange={(e) => setCity(e.target.value)}>
              {cities.map((City) => (
                <option key={City.value} value={City.value}>
                  {City.name}
                </option>
              ))}
            </select>
          </div>
          <div className="date">
            <h3>التاريخ</h3>
            <h4>{hijriDate}</h4>
            <h4> {dateTime} </h4>
          </div>
        </div>

        {/*  */}
        <div className="nextPrayer">
          <h3>الصلاة القادمة: {nextPrayer}</h3>
          <h2>{countdown}</h2>
        </div>
        {/*  */}
        <Prayer
          name="الفجر :"
          time={formatTime(prayerTime.Fajr)}
          active={nextPrayer === "الفجر"}
        />
        <Prayer
          name="الظهر :"
          time={formatTime(prayerTime.Dhuhr)}
          active={nextPrayer === "الظهر"}
        />
        <Prayer
          name="العصر :"
          time={formatTime(prayerTime.Asr)}
          active={nextPrayer === "العصر"}
        />
        <Prayer
          name="المغرب :"
          time={formatTime(prayerTime.Maghrib)}
          active={nextPrayer === "المغرب"}
        />
        <Prayer
          name="العشاء :"
          time={formatTime(prayerTime.Isha)}
          active={nextPrayer === "العشاء"}
        />
      </div>
    </section>
  );
}

export default App;
