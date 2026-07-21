
function Form() {
    return (
        <div>
            <h1>Connecter vous avec votre username et votre code precedement donner par le professeur ou L'administrateur.
            </h1>
            <p>Avant de vous connecter veuiler lire attentivement ce message.</p>
            <p>Si vous n'avez pas recu de username ou de code contacter l'administrateur ... //lien kap voye nan paj kontak </p>
            <form action="">
                <input type="text"
                    name="username"
                    placeholder="Enter your username" />

                <input type="password" name="code" id="code"
                    placeholder="Enter your code" />

                <button>Connect</button>
            </form>
        </div>
    )
}

export default Form