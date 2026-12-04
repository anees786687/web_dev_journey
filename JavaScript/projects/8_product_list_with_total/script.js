const shopContainerProductList = document.querySelector('#shop-container-product-list ul');
const cartList = document.querySelector('#cart-list');
const cartTotal = document.querySelector('#total');

const products = [
    { id: 'laptop', name: 'Laptop', price: 999 },
    { id: 'mouse', name: 'Wireless Mouse', price: 25 },
    { id: 'keyboard', name: 'Mechanical Keyboard', price: 75 }
];

const selected = [];
let total = 0;


function updateCart(product){
    // check the selected array to see if the product id is present
    const itemPresent = selected.find((selectedItem) => selectedItem.id === product.id);

    if(itemPresent){
        // if item is present then just increment the count
        itemPresent.count++;
        // and update tht total
        total += itemPresent.price
        // itemPresent.price = itemPresent.price * itemPresent.count;
        updateCartItem(product);
    }
    else{
        // if not then add it
        product['count'] = 1; // set the count of the item to 1;
        total += product.price; // add the price of the item to the total
        selected.push(product);

        // display the item in the cart
        createCartItem(product);
    }
    cartTotal.textContent = `$${total}`;

}

function updateCartItem(product){
    const cartItem = [...document.querySelectorAll('.cart-item span')].find((item) => item.id === product.id);
    cartItem.textContent = `${product.name} x ${product.count}`;

    const itemTotal =cartItem.nextSibling;
    itemTotal.textContent = `${product.price * product.count}`;


}

function createCartItem(product){
    const cartItem = document.createElement('div')
    cartItem.classList.add('cart-item');
    
    const itemNameAndCount = document.createElement('span');
    itemNameAndCount.textContent = `${product.name} x ${product.count}`;
    itemNameAndCount.id = product.id;

    const itemTotal = document.createElement('span');
    itemTotal.textContent = `${product.price * product.count}`;

    const trashIcon = document.createElement('i');
    trashIcon.dataset.index = product.id;
    trashIcon.setAttribute('class','fa fa-trash-o');
    trashIcon.style.fontSize = '24px';
    trashIcon.style.cursor = 'pointer';
    trashIcon.style.width = 'min-content';
    trashIcon.addEventListener('click',(event)=>{
        event.stopPropagation();
        cartItem.remove();
        let indexToBeRemoved = selected.findIndex((item) => item.id === product.id);
        total -= selected[indexToBeRemoved].price * selected[indexToBeRemoved].count;
        cartTotal.textContent = `$${total}`;
        selected.splice(indexToBeRemoved,1);
        console.log(selected);
    })

    cartItem.append(itemNameAndCount);
    cartItem.append(itemTotal);
    cartItem.append(trashIcon);

    cartList.append(cartItem);
}

for(const product of products){
    let productButton = document.createElement('button');
    productButton.textContent = `${product.name} for $${product.price}`;
    productButton.classList.add('button');
    productButton.addEventListener('click',()=>{
        updateCart(product);
    });
    shopContainerProductList.append(productButton);
}


