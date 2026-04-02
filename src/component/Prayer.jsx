// export default function Prayer({name ,time}){

//     return(
//         <div className="prayer">
//             <p className="name-prayer">{name}</p>
//             <p className="time-prayer">{time}</p>
//         </div>
//     )
// }
function Prayer({ name, time, active }) {
  return (
    <div className={`prayer ${active ? "active" : ""}`}>
      <span>{name}</span>
      <span>{time}</span>
    </div>
  );
}

export default Prayer;
