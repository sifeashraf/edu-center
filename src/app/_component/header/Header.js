import Image from "next/image";
import image from "../../../assets/maybelast.webp";
import { BurgerMenu } from "./BurgerMenu";
export default function Header() {
  return (
    <header className="flex justify-between items-center my-2 mx-3 h-16">
      <div className="w-[170px] overflow-hidden flex items-center  font-bold">
        <Image src={image} alt="Logo" className="w-full" />
      </div>
      <ul className="flex gap-7 flex-nowrap font-normal text-[18px] max-lg:hidden">
        <li>
          <a href="">Home</a>
        </li>
        <li>
          <a href="">About</a>
        </li>
        <li>
          <a href="">Courses</a>
        </li>
        <li>
          <a href="">Teachers</a>
        </li>
        <li className="shrink-0">
          <a href="">Success Stories</a>
        </li>
        <li>Contact</li>
      </ul>
      <button className="bg-violet-700 text-white p-2 text-[21px] rounded-xl max-lg:hidden">
        Log in
      </button>
      <BurgerMenu />
    </header>
  );
}
