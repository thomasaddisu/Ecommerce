import axios from 'axios'
import { useEffect, useState } from 'react';
import Header from '../../components/Header';
import './homepage.css'
import ProductGrid from './ProductGrid';


function HomePage({cart}) {

    const [products,setProducts] = useState([]);
    

    useEffect(()=>{
        axios.get('api/products')
         .then(res=>setProducts(res.data))
         
    },[])

    // fetch('http://localhost:3000/api/products')
    // .then(res=>res.json())
    // .then(data=>console.log(data))
    // .catch(err=>console.error(err)) 
    
    
    
    return(
        <> 
            <title>Homepage</title>
            
            <Header cart={cart}></Header>
            <div className="home-page">
                <ProductGrid products={products}/>
            </div>
        </>
    )
}


export default HomePage;