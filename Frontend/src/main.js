import "./style.css" ;


const pages = document.querySelectorAll(".nav-page") ;
const activePageBtnClass = ["text-indigo-300", "font-semibold" , "bg-[rgb(79,57,246,0.4)]"] ;
const inactivePageBtnClass = ["text-indigo-50"] ;

pages.forEach(page => {
    page.addEventListener("click",function(){
        pages.forEach(p =>{
            p.classList.remove(...activePageBtnClass) ;
            p.classList.add(...inactivePageBtnClass) ;

        })
        this.classList.add(...activePageBtnClass) ;
        this.classList.remove(...inactivePageBtnClass);
    })
});