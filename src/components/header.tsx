import ButtonConnect from "./buttonConnect"

function Header() {
  return (
    <div >
        <h1 className="text-6xl font-bold">BM Quiz (Biginner to Master)</h1>
        <div className="btn mt-6">
          <ButtonConnect />
        </div>
    </div>
  )
}

export default Header